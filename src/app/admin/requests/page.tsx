
"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, Loader } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, Timestamp } from "firebase/firestore";
import { useNotifications } from "@/hooks/use-notifications";

export interface EditorRequest {
    id: string;
    studentName: string;
    studentEmail: string;
    transactionId: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: Timestamp;
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<EditorRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { addNotification } = useNotifications();


  useEffect(() => {
    const q = query(collection(db, "editorRequests"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const requestsData: EditorRequest[] = [];
        querySnapshot.forEach((doc) => {
            requestsData.push({ id: doc.id, ...doc.data() } as EditorRequest);
        });
        setRequests(requestsData);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching editor requests: ", error);
        toast({variant: "destructive", title: "Error", description: "Could not fetch editor requests."});
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  const handleRequestStatusChange = async (request: EditorRequest, newStatus: 'Approved' | 'Rejected') => {
    const requestRef = doc(db, "editorRequests", request.id);
    try {
        await updateDoc(requestRef, { status: newStatus });
        toast({
            title: "Request Updated",
            description: `The request has been ${newStatus.toLowerCase()}.`
        });
        // This is a placeholder for sending a notification to a specific user.
        // In a real app, this would use a backend service to target the right user.
        console.log(`Notification for ${request.studentEmail}: Your editor request was ${newStatus.toLowerCase()}`);
        addNotification({
            title: `Editor Request ${newStatus}`,
            description: `Your request for the advanced code editor has been ${newStatus.toLowerCase()}.`,
            path: '/playground'
        })
    } catch (error) {
         toast({variant: "destructive", title: "Error", description: "Could not update the request."});
    }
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
            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader className="animate-spin h-8 w-8 text-primary" />
                </div>
             ) : requests.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date</TableHead>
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
                        <TableCell className="text-muted-foreground text-xs">{request.createdAt?.toDate().toLocaleDateString()}</TableCell>
                        <TableCell>
                        <Badge variant={getStatusBadgeVariant(request.status)}>
                            {getStatusBadgeIcon(request.status)}
                            {request.status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        {request.status === 'Pending' && (
                            <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="outline" onClick={() => handleRequestStatusChange(request, 'Rejected')}>
                                    <X className="mr-2 h-4 w-4" /> Reject
                                </Button>
                                <Button size="sm" onClick={() => handleRequestStatusChange(request, 'Approved')}>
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
