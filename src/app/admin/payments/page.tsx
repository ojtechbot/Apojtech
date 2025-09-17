
"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Loader } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, Timestamp } from "firebase/firestore";
import type { Payment } from "@/lib/types";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "tutorialPayments"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const paymentsData: Payment[] = [];
        querySnapshot.forEach((doc) => {
            paymentsData.push({ id: doc.id, ...doc.data() } as Payment);
        });
        setPayments(paymentsData);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching payments: ", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);


  const handleConfirmPayment = async (paymentId: string) => {
    const paymentRef = doc(db, "tutorialPayments", paymentId);
    await updateDoc(paymentRef, { status: 'Confirmed' });
  };

  if (isLoading) {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                        Payments
                    </h1>
                    <p className="text-muted-foreground">
                        Review and confirm student tutorial payments.
                    </p>
                </div>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Payment Submissions</CardTitle>
                    <CardDescription>A list of all tutorial payment submissions.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                Payments
            </h1>
            <p className="text-muted-foreground">
                Review and confirm student tutorial payments.
            </p>
        </div>
      </div>

      <Card>
          <CardHeader>
            <CardTitle>Payment Submissions</CardTitle>
            <CardDescription>A list of all tutorial payment submissions.</CardDescription>
          </CardHeader>
          <CardContent>
            {payments.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payments.map((payment) => (
                    <TableRow key={payment.id}>
                        <TableCell className="font-medium">{payment.studentName}</TableCell>
                        <TableCell>{payment.studentEmail}</TableCell>
                        <TableCell>
                        <Badge variant={payment.plan === 'Personal' ? "default" : "secondary"}>{payment.plan} Tutorial</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{payment.transactionId}</TableCell>
                        <TableCell>
                        <Badge variant={payment.status === 'Confirmed' ? 'default' : 'outline'} className={payment.status === 'Confirmed' ? 'bg-green-500/20 text-green-700' : ''}>
                            {payment.status === 'Confirmed' ? <CheckCircle className="mr-1.5 h-3 w-3" /> : <Clock className="mr-1.5 h-3 w-3" />}
                            {payment.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        {payment.status === 'Pending' && (
                            <Button size="sm" onClick={() => handleConfirmPayment(payment.id)}>
                                Confirm Payment
                            </Button>
                        )}
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            ) : (
                <div className="text-center text-muted-foreground py-12">
                    No payment submissions yet.
                </div>
            )}
          </CardContent>
        </Card>
    </div>
  );
}

    