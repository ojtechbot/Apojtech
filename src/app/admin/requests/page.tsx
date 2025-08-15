
"use client"

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock } from "lucide-react";
import { editorRequests as initialRequests } from "@/lib/data";
import type { EditorRequest } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<EditorRequest[]>(initialRequests);
  const { toast } = useToast();

  const handleRequestStatusChange = (requestId: string, newStatus: 'Approved' | 'Rejected') => {
    setRequests(requests.map(r => 
      r.id === requestId ? { ...r, status: newStatus } : r
    ));
    toast({
        title: "Request Updated",
        description: `The request has been ${newStatus.toLowerCase()}.`
    })
    // In a real app, you would update this in your database.
  };
  
  const getStatusBadgeVariant = (status: EditorRequest['status']) => {
    switch (status) {
      case 'Approved': return 'default';
      case 'Rejected': return 'destructive';
      case 'Pending': return 'secondary';
      default: return 'outline';
    }
  }

   const getStatusBadgeIcon = (status: EditorRequest['status']) => {
    switch (status) {
      case 'Approved': return <Check className="mr-1.5 h-3 w-3" />;
      case 'Rejected': return <X className="mr-1.5 h-3 w-3" />;
      case 'Pending': return <Clock className="mr-1.5 h-3 w-3" />;
      default: return null;
    }
  }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                Editor Requests
            </h1>
            <p className="text-muted-foreground">
                Manage student requests for the advanced code editor.
            </p>
        </div>
      </div>

      <Card>
          <CardHeader>
            <CardTitle>Access Requests</CardTitle>
            <CardDescription>A list of all student payment submissions for the advanced editor.</CardDescription>
          </CardHeader>
          <CardContent>
            {requests.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map((request) => (
                    <TableRow key={request.id}>
                        <TableCell className="font-medium">{request.studentName}</TableCell>
                        <TableCell>{request.studentEmail}</TableCell>
                        <TableCell className="font-mono text-xs">{request.transactionId}</TableCell>
                        <TableCell>
                        <Badge variant={getStatusBadgeVariant(request.status)}>
                            {getStatusBadgeIcon(request.status)}
                            {request.status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        {request.status === 'Pending' && (
                            <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="outline" onClick={() => handleRequestStatusChange(request.id, 'Rejected')}>
                                    <X className="mr-2 h-4 w-4" /> Reject
                                </Button>
                                <Button size="sm" onClick={() => handleRequestStatusChange(request.id, 'Approved')}>
                                    <Check className="mr-2 h-4 w-4" /> Approve
                                </Button>
                            </div>
                        )}
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            ) : (
                <div className="text-center text-muted-foreground py-12">
                    No access requests yet.
                </div>
            )}
          </CardContent>
        </Card>
    </div>
  );
}
