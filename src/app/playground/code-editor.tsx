
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Loader, Save } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from "firebase/firestore"; 
import { onAuthStateChanged, User } from 'firebase/auth';

export function CodeEditor() {
  const [code, setCode] = useState('console.log("Hello, World!");');
  const [output, setOutput] = useState<string[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
      if (currentUser) {
        loadCode(currentUser);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadCode = async (currentUser: User) => {
    const docRef = doc(db, "playgrounds", currentUser.uid);
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setCode(docSnap.data().code);
      } 
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Error loading code",
        description: "Could not load your saved code from Firestore.",
      });
    }
  }

  const saveCode = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not signed in",
        description: "You must be signed in to save your code.",
      });
      return;
    }
    setIsSaving(true);
    try {
      await setDoc(doc(db, "playgrounds", user.uid), { code });
      toast({
        title: "Code Saved!",
        description: "Your code has been saved to the cloud.",
      });
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Error saving code",
        description: "Could not save your code to Firestore.",
      });
    } finally {
        setIsSaving(false);
    }
  }

  const runCode = () => {
    setOutput([]);
    const consoleLog = console.log;
    
    console.log = (...args) => {
      const newOutput = args.map(arg => {
        if (typeof arg === 'object' && arg !== null) {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return '[Circular Object]';
          }
        }
        return String(arg);
      }).join(' ');

      setOutput(prev => [...prev, newOutput]);
      consoleLog(...args);
    };

    try {
      new Function(code)();
    } catch (err: any) {
      setOutput(prev => [...prev, `Error: ${err.message}`]);
    } finally {
        console.log = consoleLog;
    }
  };
  
  const clearConsole = () => {
    setOutput([]);
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-80"><Loader className="animate-spin" /></div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex justify-end gap-2">
            <Button onClick={saveCode} size="sm" variant="outline" disabled={isSaving || !user}>
              {isSaving ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4"/>}
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
            <Button onClick={runCode} size="sm">
                <Play className="mr-2 h-4 w-4"/>
                Run
            </Button>
        </div>
        <Textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="font-code h-80 rounded-md border bg-muted/50 p-4 text-sm"
          placeholder="Write your JavaScript here..."
          disabled={!user}
        />
        {!user && <p className="text-xs text-muted-foreground text-center">Please sign in to save and load your code.</p>}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
            <h3 className="font-semibold">Console</h3>
            <Button onClick={clearConsole} size="sm" variant="outline">
                <Trash2 className="mr-2 h-4 w-4"/>
                Clear
            </Button>
        </div>
        <div className="font-code h-80 rounded-md border bg-muted/50 p-4 text-sm overflow-auto">
          {output.length > 0 ? (
            output.map((line, index) => (
              <pre key={index} className={`whitespace-pre-wrap ${line.startsWith('Error:') ? 'text-red-500' : ''}`}>{'>'} {line}</pre>
            ))
          ) : (
            <p className="text-muted-foreground">Output will appear here...</p>
          )}
        </div>
      </div>
    </div>
  );
}
