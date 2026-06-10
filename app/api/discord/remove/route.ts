import { NextRequest, NextResponse } from 'next/server'

const DISCORD_API_BASE = 'https://discord.com/api/v10'

export async function POST(request: NextRequest) {
  try {
    const { botToken, memberIds } = await request.json()

    if (!botToken || !memberIds || memberIds.length === 0) {
      return NextResponse.json(
        { error: 'Bot token and member IDs are required' },
        { status: 400 }
      )
    }

    const guildId = request.headers.get('x-discord-guild-id')

    const removed: string[] = []
    const errors: string[] = []

    // Remove members one by one (Discord API doesn't support bulk remove)
    for (const memberId of memberIds) {
      try {
        // Try to kick using guild members management endpoint
        const response = await fetch(
          `${DISCORD_API_BASE}/guilds/${guildId}/members/${memberId}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bot ${botToken}`,
              'Content-Type': 'application/json',
            },
          }
        )

        if (response.ok) {
          removed.push(memberId)
        } else {
          const errorText = await response.text()
          errors.push(`Failed to remove ${memberId}: ${errorText}`)
        }
      } catch (e: any) {
        errors.push(`Error removing ${memberId}: ${e.message}`)
      }
    }

    return NextResponse.json({ removed, errors })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}