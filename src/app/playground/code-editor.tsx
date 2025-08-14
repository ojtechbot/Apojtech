
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Loader, Save, FilePlus, FolderPlus, FileText, FileCode2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from 'firebase/auth';
import { generateReadme } from './actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ProjectFile {
    name: string;
    content: string;
}

const initialProject: ProjectFile[] = [{
    name: "script.js",
    content: 'console.log("Hello, World!");'
}];

export function CodeEditor() {
    const [projectFiles, setProjectFiles] = useState<ProjectFile[]>(initialProject);
    const [activeFileIndex, setActiveFileIndex] = useState(0);
    const [output, setOutput] = useState<string[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
    const [newProjectDescription, setNewProjectDescription] = useState("");
    const [isGeneratingReadme, setIsGeneratingReadme] = useState(false);

    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);
            if (currentUser) {
                loadProject(currentUser);
            }
        });

        return () => unsubscribe();
    }, []);

    const loadProject = async (currentUser: User) => {
        const docRef = doc(db, "playgrounds", currentUser.uid);
        try {
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                if(data.projectFiles && Array.isArray(data.projectFiles) && data.projectFiles.length > 0) {
                    setProjectFiles(data.projectFiles);
                    setActiveFileIndex(0);
                }
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error loading project",
                description: "Could not load your saved project from Firestore.",
            });
        }
    }

    const saveProject = async () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "Not signed in",
                description: "You must be signed in to save your project.",
            });
            return;
        }
        setIsSaving(true);
        try {
            await setDoc(doc(db, "playgrounds", user.uid), { projectFiles });
            toast({
                title: "Project Saved!",
                description: "Your project has been saved to the cloud.",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error saving project",
                description: "Could not save your project to Firestore.",
            });
        } finally {
            setIsSaving(false);
        }
    }
    
    const handleCreateNewProject = async () => {
        if(!newProjectDescription.trim()) {
            toast({ variant: "destructive", title: "Description is required."});
            return;
        }
        setIsGeneratingReadme(true);
        const result = await generateReadme({ description: newProjectDescription });
        if(result.error || !result.result) {
            toast({ variant: "destructive", title: "Error generating README", description: result.error });
            const newProject = [{ name: "README.md", content: `Project: ${newProjectDescription}` }];
            setProjectFiles(newProject);
        } else {
            const newProject = [{ name: "README.md", content: result.result.readme }];
            setProjectFiles(newProject);
        }
        setActiveFileIndex(0);
        setIsGeneratingReadme(false);
        setNewProjectDescription("");
        setIsNewProjectModalOpen(false);
    }

    const addNewFile = (extension: 'html' | 'css' | 'js' | 'txt') => {
        const newFileName = `new-file-${projectFiles.length}.${extension}`;
        setProjectFiles([...projectFiles, { name: newFileName, content: ''}]);
        setActiveFileIndex(projectFiles.length);
    }

    const runCode = () => {
        setOutput([]);
        const jsCode = projectFiles.find(f => f.name.endsWith('.js'))?.content;
        if (!jsCode) {
            setOutput(["No JavaScript file to run."]);
            return;
        }
        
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
            new Function(jsCode)();
        } catch (err: any) {
            setOutput(prev => [...prev, `Error: ${err.message}`]);
        } finally {
            console.log = consoleLog;
        }
    };
    
    const clearConsole = () => {
        setOutput([]);
    }

    const handleCodeChange = (content: string) => {
        const updatedFiles = [...projectFiles];
        updatedFiles[activeFileIndex].content = content;
        setProjectFiles(updatedFiles);
    }

    const activeFile = projectFiles[activeFileIndex];

    if (isLoading) {
        return <div className="flex justify-center items-center h-80"><Loader className="animate-spin" /></div>
    }

    return (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-1 flex flex-col gap-2">
                <div className="flex gap-2">
                    <Button onClick={() => setIsNewProjectModalOpen(true)} size="sm" variant="outline" className="flex-1">
                        <FolderPlus className="mr-2 h-4 w-4" /> New Project
                    </Button>
                </div>
                 <Card className="flex-grow">
                    <CardHeader className="p-2 border-b">
                        <CardTitle className="text-sm">Files</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                        {projectFiles.map((file, index) => (
                             <Button 
                                key={index} 
                                variant={index === activeFileIndex ? "secondary" : "ghost"}
                                className="w-full justify-start h-8 mb-1"
                                onClick={() => setActiveFileIndex(index)}
                             >
                                {file.name.endsWith('.js') && <FileCode2 className="mr-2 h-4 w-4"/>}
                                {(file.name.endsWith('.html') || file.name.endsWith('.css')) && <FileCode2 className="mr-2 h-4 w-4"/>}
                                {file.name.endsWith('.md') && <FileText className="mr-2 h-4 w-4"/>}
                                {file.name.endsWith('.txt') && <FileText className="mr-2 h-4 w-4"/>}
                                {file.name}
                            </Button>
                        ))}
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="outline" className="w-full mt-2"><FilePlus className="mr-2 h-4 w-4" /> Add File</Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => addNewFile('js')}>JavaScript (.js)</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => addNewFile('html')}>HTML (.html)</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => addNewFile('css')}>CSS (.css)</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => addNewFile('txt')}>Text (.txt)</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-3 flex flex-col gap-2">
                 <div className="flex justify-end gap-2">
                    <Button onClick={saveProject} size="sm" variant="outline" disabled={isSaving || !user}>
                        {isSaving ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Saving...' : 'Save Project'}
                    </Button>
                    <Button onClick={runCode} size="sm" disabled={!projectFiles.some(f => f.name.endsWith('.js'))}>
                        <Play className="mr-2 h-4 w-4" />
                        Run JS
                    </Button>
                </div>
                <Textarea
                    value={activeFile?.content || ""}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    className="font-code h-80 rounded-md border bg-muted/50 p-4 text-sm flex-grow"
                    placeholder="Write your code here..."
                    disabled={!user || !activeFile}
                />
            </div>
        </div>

         <div className="mt-4">
             <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Console</h3>
                <Button onClick={clearConsole} size="sm" variant="outline">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear
                </Button>
            </div>
            <div className="font-code h-40 rounded-md border bg-muted/50 p-4 text-sm overflow-auto">
                {output.length > 0 ? (
                    output.map((line, index) => (
                        <pre key={index} className={`whitespace-pre-wrap ${line.startsWith('Error:') ? 'text-red-500' : ''}`}>{'>'} {line}</pre>
                    ))
                ) : (
                    <p className="text-muted-foreground">Output will appear here...</p>
                )}
            </div>
        </div>
        {!user && <p className="text-xs text-muted-foreground text-center mt-2">Please sign in to save and load your projects.</p>}

        <Dialog open={isNewProjectModalOpen} onOpenChange={setIsNewProjectModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                    <DialogDescription>
                        Describe your project, and we'll generate a README.md file to get you started.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-2">
                    <Label htmlFor="project-description">Project Description</Label>
                    <Input id="project-description" value={newProjectDescription} onChange={e => setNewProjectDescription(e.target.value)} placeholder="e.g., A simple to-do list app" />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsNewProjectModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateNewProject} disabled={isGeneratingReadme}>
                        {isGeneratingReadme && <Loader className="mr-2 h-4 w-4 animate-spin"/>}
                        {isGeneratingReadme ? 'Generating...' : 'Create Project'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </>
    );
}

// Dummy components to avoid breaking the UI temporarily
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
