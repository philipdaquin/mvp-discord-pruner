'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'

interface Member {
  id: string
  username: string
  displayName: string
  joinedAt: string
  lastMessage: string | null
  daysInactive: number
  roles: string[]
}

export default function DiscordPrunerPage() {
  const [botToken, setBotToken] = useState('')
  const [guildId, setGuildId] = useState('')
  const [inactiveDays, setInactiveDays] = useState('30')
  const [isLoading, setIsLoading] = useState(false)
  const [members, setMembers] = useState<Member[]>([])
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  const fetchMembers = async () => {
    if (!botToken || !guildId) {
      setError('Please enter both Bot Token and Guild ID')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/discord/prune', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          botToken, 
          guildId, 
          inactiveDays: parseInt(inactiveDays) 
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch members')
      }

      setMembers(data.members || [])
      setIsConnected(true)
    } catch (e: any) {
      setError(e.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleMember = (memberId: string) => {
    const newSelected = new Set(selectedMembers)
    if (newSelected.has(memberId)) {
      newSelected.delete(memberId)
    } else {
      newSelected.add(memberId)
    }
    setSelectedMembers(newSelected)
  }

  const toggleAll = () => {
    if (selectedMembers.size === members.length) {
      setSelectedMembers(new Set())
    } else {
      setSelectedMembers(new Set(members.map(m => m.id)))
    }
  }

  const removeSelected = async () => {
    if (selectedMembers.size === 0) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/discord/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          botToken, 
          memberIds: Array.from(selectedMembers) 
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to remove members')
      }

      // Remove successfully kicked members from list
      const removedIds = new Set(data.removed || [])
      setMembers(members.filter(m => !removedIds.has(m.id)))
      setSelectedMembers(new Set())
    } catch (e: any) {
      setError(e.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    return new Date(dateStr).toLocaleDateString()
  }

  return (
    <div className="container mx-auto py-10 max-w-6xl">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Discord Member Pruner</h1>
          <p className="text-muted-foreground">
            Identify and remove inactive members from your Discord server
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Server Connection</CardTitle>
            <CardDescription>Enter your Discord bot credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="botToken">Bot Token</Label>
                <Input
                  id="botToken"
                  type="password"
                  placeholder="Enter your Discord bot token"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guildId">Server ID (Guild ID)</Label>
                <Input
                  id="guildId"
                  placeholder="Enter your server ID"
                  value={guildId}
                  onChange={(e) => setGuildId(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="inactiveDays">Inactivity Threshold (days)</Label>
              <Input
                id="inactiveDays"
                type="number"
                placeholder="30"
                value={inactiveDays}
                onChange={(e) => setInactiveDays(e.target.value)}
                className="max-w-xs"
              />
            </div>
            <Button onClick={fetchMembers} disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Scan for Inactive Members'}
            </Button>
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {isConnected && members.length > 0 && (
          <>
            <Separator />
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Inactive Members ({members.length})</CardTitle>
                    <CardDescription>
                      Members with no messages in the last {inactiveDays} days
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={toggleAll}>
                      {selectedMembers.size === members.length ? 'Deselect All' : 'Select All'}
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={removeSelected}
                      disabled={selectedMembers.size === 0 || isLoading}
                    >
                      {isLoading ? 'Removing...' : `Remove ${selectedMembers.size} Members`}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-4 p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <Checkbox
                        checked={selectedMembers.has(member.id)}
                        onCheckedChange={() => toggleMember(member.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{member.username}</span>
                          {member.displayName && member.displayName !== member.username && (
                            <Badge variant="secondary">{member.displayName}</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Joined: {formatDate(member.joinedAt)} • Last message: {formatDate(member.lastMessage)}
                        </div>
                      </div>
                      <Badge variant="outline">
                        {member.daysInactive} days inactive
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {isConnected && members.length === 0 && (
          <Card>
            <CardContent className="py-10">
              <p className="text-center text-muted-foreground">
                No inactive members found! Your server looks healthy. 🎉
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}