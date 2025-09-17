
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Loader } from "lucide-react";
import { Banknote, User, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const tutorialPlans = [
    {
        name: "General Tutorial",
        price: "20,000",
        duration: "14 days",
        icon: <Users />,
        features: [
            "Group sessions",
            "Access to all course materials",
            "Community support",
            "Weekly Q&A sessions"
        ]
    },
    {
        name: "Personal Tutorial",
        price: "30,000",
        duration: "14 days",
        icon: <User />,
        features: [
            "One-on-one mentorship",
            "Personalized learning plan",
            "Direct access to instructor",
            "Code reviews and feedback"
        ]
    }
]

export default function PricingPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', transactionId: '' });
    const [whatsappLink, setWhatsappLink] = useState('');

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.displayName || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const handleRegisterClick = (planName: string) => {
        if (!user) {
            toast({ variant: "destructive", title: "Please sign in", description: "You need to be signed in to register for a tutorial." });
            return;
        }
        setSelectedPlan(planName);
        setIsFormOpen(true);
    }

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({...prev, [id]: value}));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await addDoc(collection(db, "tutorialPayments"), {
                studentName: formData.name,
                studentEmail: formData.email,
                plan: selectedPlan,
                transactionId: formData.transactionId,
                status: "Pending",
                createdAt: serverTimestamp()
            });

            const message = `
*Tutorial Payment Submission*

*Full Name:* ${formData.name}
*Email:* ${formData.email}
*Selected Plan:* ${selectedPlan}
*Transaction ID/Ref:* ${formData.transactionId}

Please attach the receipt screenshot.
            `;

            const encodedMessage = encodeURIComponent(message);
            const link = `https://wa.me/2348081428591?text=${encodedMessage}`;
            setWhatsappLink(link);

            setIsFormOpen(false);
            setIsConfirmOpen(true);
        } catch (error) {
            console.error("Error submitting payment proof: ", error);
            toast({ variant: "destructive", title: "Submission Failed", description: "Could not save your request. Please try again." });
        } finally {
            setIsLoading(false);
        }
    }


  return (
    <div className="flex flex-col gap-12">
        <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
            Unlock Your Potential
            </h1>
            <p className="text-lg text-muted-foreground mt-4 max-w-2xl mx-auto">
                Choose a tutorial plan that fits your learning style and get personalized guidance from our expert instructors.
            </p>
        </div>

        <Card className="max-w-md mx-auto w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Banknote/> Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                <p className="font-semibold">Account Number: <span className="font-mono text-primary">6118503261</span></p>
                <p className="font-semibold">Bank: <span className="font-mono text-primary">OPay</span></p>
                <p className="font-semibold">Account Name: <span className="font-mono text-primary">POMARI OSAIN JUSTIN</span></p>
                <p className="text-sm text-muted-foreground pt-2">After payment, please click "Register Now" on your chosen plan below and submit the form with your transaction details.</p>
            </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {tutorialPlans.map(plan => (
                <Card key={plan.name} className="flex flex-col">
                    <CardHeader className="items-center text-center">
                         <div className="p-3 bg-primary/10 rounded-full mb-2 text-primary">
                            {plan.icon}
                        </div>
                        <CardTitle className="font-headline text-2xl">{plan.name}</CardTitle>
                        <p className="text-4xl font-bold">₦{plan.price}</p>
                        <p className="text-muted-foreground">for {plan.duration}</p>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <ul className="space-y-3">
                           {plan.features.map(feature => (
                             <li key={feature} className="flex items-center gap-2">
                                <Check className="h-5 w-5 text-green-500" />
                                <span className="text-muted-foreground">{feature}</span>
                            </li>
                           ))}
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={() => handleRegisterClick(plan.name)}>Register Now</Button>
                    </CardFooter>
                </Card>
            ))}
        </div>

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Submit Payment for {selectedPlan}</DialogTitle>
                    <DialogDescription>
                        Please fill out the form below after making your payment.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" value={formData.name} onChange={handleFormChange} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={formData.email} onChange={handleFormChange} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="transactionId">Transaction ID / Reference</Label>
                        <Input id="transactionId" value={formData.transactionId} onChange={handleFormChange} placeholder="e.g., 9876543210" required />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsFormOpen(false)} type="button">Cancel</Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin"/>}
                            Submit
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Redirecting to WhatsApp</AlertDialogTitle>
                    <AlertDialogDescription>
                        Please click the button below to open WhatsApp and send your pre-filled payment details to the instructor. You will need to manually attach your payment receipt.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <Button variant="ghost" onClick={() => setIsConfirmOpen(false)}>Cancel</Button>
                    <AlertDialogAction asChild>
                        <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            Open WhatsApp
                        </a>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

    </div>
  )
}

    