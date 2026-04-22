"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { FilePlus, DollarSign, Calendar } from "lucide-react"
import type { ChangeOrder } from "@/app/page"

const projects = [
  "Downtown Office Tower",
  "Riverside Apartments",
  "Industrial Warehouse",
  "Medical Center Wing B",
  "Highway Overpass Project",
]

const reasons = [
  "Owner Request",
  "Design Error",
  "Unforeseen Condition",
  "Weather",
  "Other",
]

interface ChangeOrderFormProps {
  onSubmit: (order: Omit<ChangeOrder, "id" | "coNumber" | "status" | "date">) => void
}

export function ChangeOrderForm({ onSubmit }: ChangeOrderFormProps) {
  const [project, setProject] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [costImpact, setCostImpact] = useState("")
  const [scheduleImpact, setScheduleImpact] = useState("")
  const [reason, setReason] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!project || !title || !description || !costImpact || !scheduleImpact || !reason) {
      return
    }

    onSubmit({
      project,
      title,
      description,
      costImpact: parseFloat(costImpact),
      scheduleImpact: parseInt(scheduleImpact),
      reason,
    })

    // Reset form
    setProject("")
    setTitle("")
    setDescription("")
    setCostImpact("")
    setScheduleImpact("")
    setReason("")
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl text-foreground">
          <FilePlus className="h-5 w-5 text-primary" />
          New Change Order
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="project">Project</FieldLabel>
                <Select value={project} onValueChange={setProject}>
                  <SelectTrigger id="project" className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {projects.map((p) => (
                      <SelectItem key={p} value={p} className="text-foreground hover:bg-muted">
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field className="lg:col-span-2">
                <FieldLabel htmlFor="title">Change Order Title</FieldLabel>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a descriptive title"
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide detailed description of the change order..."
                className="min-h-24 bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
              />
            </Field>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="costImpact" className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-primary" />
                  Cost Impact ($)
                </FieldLabel>
                <Input
                  id="costImpact"
                  type="number"
                  value={costImpact}
                  onChange={(e) => setCostImpact(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="scheduleImpact" className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-primary" />
                  Schedule Impact (days)
                </FieldLabel>
                <Input
                  id="scheduleImpact"
                  type="number"
                  value={scheduleImpact}
                  onChange={(e) => setScheduleImpact(e.target.value)}
                  placeholder="0"
                  min="0"
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="reason">Reason</FieldLabel>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="reason" className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {reasons.map((r) => (
                      <SelectItem key={r} value={r} className="text-foreground hover:bg-muted">
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8"
              >
                Submit Change Order
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
