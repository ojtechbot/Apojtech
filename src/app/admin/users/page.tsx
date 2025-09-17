
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader, MoreVertical } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AppUser {
    uid: string;
    photoURL?: string;
    fullName?: string;
    email?: string;
    metadata?: {
        creationTime?: string;
    };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]); 
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real production app, you would have strict Firestore rules
    // to ensure only authenticated admins can perform this query.
    const usersQuery = query(collection(db, "users"), orderBy("fullName", "asc"));
    
    const unsubscribe = onSnapshot(usersQuery, (snapshot) => {
        const userList = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
            const data = doc.data();
            return {
                uid: doc.id,
                fullName: data.fullName,
                email: data.email,
                photoURL: data.photoURL,
                // Firestore timestamps need to be handled carefully.
                // This is a simplified example.
                metadata: {
                    creationTime: new Date().toLocaleDateString() // Placeholder
                }
            };
        });
        setUsers(userList);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching users:", error);
        setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

  const getFallback = (name?: string) => name ? name.charAt(0).toUpperCase() : <User />;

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
            <CardDescription>A list of all registered student accounts from Firestore.</CardDescription>
          </CardHeader>
          <CardContent>
             {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader className="animate-spin h-8 w-8 text-primary" />
                </div>
             ) : users.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Avatar</TableHead>
                    <TableHead>Display Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Joined Date</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                    <TableRow key={user.uid}>
                        <TableCell>
                             <Avatar>
                                <AvatarImage src={user.photoURL} />
                                <AvatarFallback>{getFallback(user.fullName)}</AvatarFallback>
                            </Avatar>
                        </TableCell>
                        <TableCell className="font-medium">{user.fullName || 'N/A'}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Edit User</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
             ) : (
                <div className="text-center text-muted-foreground py-20">
                   <p className="font-semibold">No Users Found</p>
                   <p className="text-sm mt-2">There are no user profiles in the Firestore 'users' collection.</p>
                </div>
             )}
          </CardContent>
        </Card>
    </div>
  );
}
