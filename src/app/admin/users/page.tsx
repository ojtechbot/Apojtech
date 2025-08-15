
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";


export default function AdminUsersPage() {
  // In a real application, this data would be fetched from a secure backend endpoint
  // that uses the Firebase Admin SDK to list all users.
  const users: any[] = []; 

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Users
            </h1>
            <p className="text-muted-foreground">
            Manage all registered students on the platform.
            </p>
        </div>
      </div>

      <Card>
          <CardHeader>
            <CardTitle>Student Roster</CardTitle>
            <CardDescription>A list of all registered student accounts.</CardDescription>
          </CardHeader>
          <CardContent>
             {users.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Avatar</TableHead>
                    <TableHead>Display Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Joined Date</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                    <TableRow key={user.uid}>
                        <TableCell>
                             <Avatar>
                                <AvatarImage src={user.photoURL} />
                                <AvatarFallback><User /></AvatarFallback>
                            </Avatar>
                        </TableCell>
                        <TableCell className="font-medium">{user.displayName || 'N/A'}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'N/A'}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
             ) : (
                <div className="text-center text-muted-foreground py-20">
                   <p className="font-semibold">User List Unavailable</p>
                   <p className="text-sm mt-2">Fetching the full student list requires a secure backend implementation.</p>
                   <p className="text-sm">This feature is coming soon!</p>
                </div>
             )}
          </CardContent>
        </Card>
    </div>
  );
}
