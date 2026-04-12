import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { devicesApi } from "@/lib/api"
import { format } from "date-fns"

export function DevicesPage() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const { data: devices, isLoading } = useQuery({
    queryKey: ["devices"],
    queryFn: devicesApi.getAll,
  })

  const filteredDevices = devices?.filter(
    (device) =>
      device.hardwareId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.deviceName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.client?.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      devicesApi.toggleActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["devices"] })
      toast({ title: "Device status updated" })
      setTogglingId(null)
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to update device status" })
      setTogglingId(null)
    },
  })

  const handleToggle = (id: number, currentStatus: boolean) => {
    setTogglingId(id)
    toggleMutation.mutate({ id, isActive: !currentStatus })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Devices</h1>
        <p className="text-muted-foreground">View and manage client devices</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Devices</CardTitle>
            <Input
              placeholder="Search devices..."
              className="max-w-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredDevices && filteredDevices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Hardware ID</TableHead>
                  <TableHead>Device Name</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Last Seen</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell>{device.id}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {device.hardwareId}
                    </TableCell>
                    <TableCell>
                      {device.deviceName || (
                        <span className="text-muted-foreground">Unnamed</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {device.client?.name ?? `Client #${device.clientId}`}
                    </TableCell>
                    <TableCell>
                      {device.lastSeenAt
                        ? format(new Date(device.lastSeenAt), "MMM d, yyyy HH:mm")
                        : "Never"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={device.isActive ? "success" : "secondary"}>
                        {device.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {togglingId === device.id ? (
                        <Loader2 className="ml-auto h-4 w-4 animate-spin" />
                      ) : (
                        <Switch
                          checked={device.isActive}
                          onCheckedChange={() =>
                            handleToggle(device.id, device.isActive)
                          }
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              {searchQuery
                ? "No devices found matching your search."
                : "No devices found."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
