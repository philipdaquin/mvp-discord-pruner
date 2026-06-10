import { NextRequest, NextResponse } from 'next/server'

const DISCORD_API_BASE = 'https://discord.com/api/v10'

interface Member {
  id: string
  username: string
  display_name: string
  joined_at: string
  communication_disabled_until: string | null
  roles: string[]
}

interface Message {
  channel_id: string
  id: string
  author: {
    id: string
  }
  timestamp: string
}

export async function POST(request: NextRequest) {
  try {
    const { botToken, guildId, inactiveDays } = await request.json()

    if (!botToken || !guildId) {
      return NextResponse.json(
        { error: 'Bot token and guild ID are required' },
        { status: 400 }
      )
    }

    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - inactiveDays)
    const cutoffISO = cutoffDate.toISOString()

    // Fetch all members from the guild
    const membersResponse = await fetch(
      `${DISCORD_API_BASE}/guilds/${guildId}/members?limit=1000`,
      {
        headers: {
          Authorization: `Bot ${botToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    if (!membersResponse.ok) {
      const errorText = await membersResponse.text()
      return NextResponse.json(
        { error: `Discord API error: ${errorText}` },
        { status: membersResponse.status }
      )
    }

    const members: Member[] = await membersResponse.json()

    // Fetch recent messages from all text channels to determine activity
    const channelsResponse = await fetch(
      `${DISCORD_API_BASE}/guilds/${guildId}/channels`,
      {
        headers: {
          Authorization: `Bot ${botToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    if (!channelsResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch channels' },
        { status: channelsResponse.status }
      )
    }

    const channels = await channelsResponse.json()
    const textChannels = channels.filter((ch: any) => ch.type === 0) // Text channels

    // Map of user ID to last message timestamp
    const userLastMessage: Record<string, string> = {}

    // Fetch messages from last 7 days (to limit API calls)
    const recentDate = new Date()
    recentDate.setDate(recentDate.getDate() - 7)
    
    // Sample a few channels to get message activity
    const channelsToCheck = textChannels.slice(0, 10) // Check first 10 channels
    
    for (const channel of channelsToCheck) {
      try {
        const messagesResponse = await fetch(
          `${DISCORD_API_BASE}/channels/${channel.id}/messages?limit=100`,
          {
            headers: {
              Authorization: `Bot ${botToken}`,
              'Content-Type': 'application/json',
            },
          }
        )

        if (messagesResponse.ok) {
          const messages: Message[] = await messagesResponse.json()
          
          for (const msg of messages) {
            const msgTime = new Date(msg.timestamp)
            if (msgTime > recentDate) {
              const authorId = msg.author.id
              if (!userLastMessage[authorId] || msg.timestamp > userLastMessage[authorId]) {
                userLastMessage[authorId] = msg.timestamp
              }
            }
          }
        }
      } catch (e) {
        // Skip channels we can't access
        continue
      }
    }

    // Filter inactive members
    const inactiveMembers = members
      .filter((member) => {
        const lastMessage = userLastMessage[member.id]
        
        // If no message in tracked channels, check when they joined
        if (!lastMessage) {
          // Member is inactive if they joined before cutoff and have no recent messages
          const joinedAt = new Date(member.joined_at)
          return joinedAt < cutoffDate
        }

        const lastMessageDate = new Date(lastMessage)
        return lastMessageDate < cutoffDate
      })
      .map((member) => ({
        id: member.id,
        username: member.username,
        displayName: member.display_name || member.username,
        joinedAt: member.joined_at,
        lastMessage: userLastMessage[member.id] || null,
        daysInactive: userLastMessage[member.id]
          ? Math.floor(
              (Date.now() - new Date(userLastMessage[member.id]).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          : Math.floor(
              (Date.now() - new Date(member.joined_at).getTime()) /
                (1000 * 60 * 60 * 24)
            ),
        roles: member.roles,
      }))
      .sort((a, b) => b.daysInactive - a.daysInactive)

    return NextResponse.json({ members: inactiveMembers })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}