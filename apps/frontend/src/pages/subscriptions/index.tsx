import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Plus, Pencil, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { subscriptionsApi, clientsApi, plansApi } from "@/lib/api"
import type { Subscription } from "@/types"
import { format } from "date-fns"

interface SubscriptionFormData {
  clientId: number
  planId: number
  price: number
  payment: boolean
  isActive: boolean
}

export function SubscriptionsPage() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSubscription, setEditingSubscription] =
    useState<Subscription | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const { data: subscriptions, isLoading } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: subscriptionsApi.getAll,
  })

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: clientsApi.getAll,
  })

  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: plansApi.getAll,
  })

  const filteredSubscriptions = subscriptions?.filter(
    (sub) =>
      sub.client?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.plan?.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<SubscriptionFormData>({
    defaultValues: {
      clientId: 0,
      planId: 0,
      price: 0,
      payment: false,
      isActive: true,
    },
  })

  const selectedClientId = watch("clientId")
  const selectedPlanId = watch("planId")
  const paymentStatus = watch("payment")
  const activeStatus = watch("isActive")

  const createMutation = useMutation({
    mutationFn: subscriptionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      toast({ title: "Subscription created successfully" })
      closeDialog()
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to create subscription" })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: Partial<Subscription>
    }) => subscriptionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      toast({ title: "Subscription updated successfully" })
      closeDialog()
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to update subscription" })
    },
  })

  const openCreateDialog = () => {
    setEditingSubscription(null)
    reset({
      clientId: 0,
      planId: 0,
      price: 0,
      payment: false,
      isActive: true,
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (subscription: Subscription) => {
    setEditingSubscription(subscription)
    reset({
      clientId: subscription.clientId,
      planId: subscription.planId,
      price: subscription.price,
      payment: subscription.payment,
      isActive: subscription.isActive,
    })
    setIsDialogOpen(true)
  }

  const closeDialog = () => {
    setIsDialogOpen(false)
    setEditingSubscription(null)
    reset()
  }

  const onSubmit = (data: SubscriptionFormData) => {
    if (!data.clientId) {
      toast({ variant: "destructive", title: "Please select a client" })
      return
    }
    if (!data.planId) {
      toast({ variant: "destructive", title: "Please select a plan" })
      return
    }

    if (editingSubscription) {
      updateMutation.mutate({ id: editingSubscription.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
          <p className="text-muted-foreground">Manage client subscriptions</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Add Subscription
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Subscriptions</CardTitle>
            <Input
              placeholder="Search subscriptions..."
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
          ) : filteredSubscriptions && filteredSubscriptions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscriptions.map((subscription) => (
                  <TableRow key={subscription.id}>
                    <TableCell>{subscription.id}</TableCell>
                    <TableCell className="font-medium">
                      {subscription.client?.name ??
                        `Client #${subscription.clientId}`}
                    </TableCell>
                    <TableCell>
                      {subscription.plan?.title ??
                        `Plan #${subscription.planId}`}
                    </TableCell>
                    <TableCell>${subscription.price}</TableCell>
                    <TableCell>
                      <Badge
                        variant={subscription.payment ? "success" : "warning"}
                      >
                        {subscription.payment ? "Paid" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={subscription.isActive ? "success" : "secondary"}
                      >
                        {subscription.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(subscription.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(subscription)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              {searchQuery
                ? "No subscriptions found matching your search."
                : "No subscriptions found. Create your first subscription."}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSubscription ? "Edit Subscription" : "Create Subscription"}
            </DialogTitle>
            <DialogDescription>
              {editingSubscription
                ? "Update the subscription details below."
                : "Fill in the details to create a new subscription."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Client</Label>
                <Select
                  value={selectedClientId?.toString() || ""}
                  onValueChange={(value) => setValue("clientId", parseInt(value))}
                  disabled={!!editingSubscription}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map((client) => (
                      <SelectItem key={client.id} value={client.id.toString()}>
                        {client.name} ({client.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Plan</Label>
                <Select
                  value={selectedPlanId?.toString() || ""}
                  onValueChange={(value) => setValue("planId", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans?.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id.toString()}>
                        {plan.title} ({plan.validity} days)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  {...register("price", { valueAsNumber: true })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="payment">Payment Received</Label>
                <Switch
                  id="payment"
                  checked={paymentStatus}
                  onCheckedChange={(checked) => setValue("payment", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Active</Label>
                <Switch
                  id="isActive"
                  checked={activeStatus}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingSubscription ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
