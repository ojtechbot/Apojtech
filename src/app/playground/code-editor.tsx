
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Loader, Save, FilePlus, FolderPlus, FileText, FileCode2, MoreVertical, FilePenLine, Share2, Download, Eye, Bot, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from 'firebase/auth';
import { generateReadme } from './actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import JSZip from 'jszip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';


interface ProjectFile {
    name: string;
    content: string;
}

const initialProject: ProjectFile[] = [{
    name: "script.js",
    content: 'console.log("Hello, World!");'
}];

const websiteTemplate: ProjectFile[] = [
    {
        name: "index.html",
        content: `<!DOCTYPE html>
<html>
<head>
    <title>My Website</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Welcome to My Website!</h1>
    <p>This is a paragraph.</p>
    <script src="script.js"></script>
</body>
</html>`
    },
    {
        name: "style.css",
        content: `body {
    font-family: sans-serif;
    line-height: 1.5;
    background-color: #f0f0f0;
    color: #333;
}

h1 {
    color: #007bff;
}`
    },
    {
        name: "script.js",
        content: `console.log("Hello from the script file!");`
    }
];


export function CodeEditor() {
    const [projectFiles, setProjectFiles] = useState<ProjectFile[]>(initialProject);
    const [activeFileIndex, setActiveFileIndex] = useState(0);
    const [output, setOutput] = useState<string[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // New Project state
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
    const [newProjectType, setNewProjectType] = useState<"ai" | "website" | "empty">("ai");
    const [newProjectDescription, setNewProjectDescription] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);

    // Rename file state
    const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
    const [fileToRenameIndex, setFileToRenameIndex] = useState<number | null>(null);
    const [newFileName, setNewFileName] = useState("");

    // Preview state
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewContent, setPreviewContent] = useState('');
    
    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);
            if (currentUser) {
                loadProject(currentUser);
            }
        });

        // Check for shared project in URL
        const urlParams = new URLSearchParams(window.location.search);
        const sharedProject = urlParams.get('project');
        if (sharedProject) {
            try {
                const decodedProject = atob(sharedProject);
                const parsedProject = JSON.parse(decodedProject);
                if (Array.isArray(parsedProject) && parsedProject.length > 0) {
                    setProjectFiles(parsedProject);
                    setActiveFileIndex(0);
                    toast({title: "Project Loaded", description: "A shared project has been loaded."});
                }
            } catch (error) {
                console.error("Failed to load shared project:", error);
                toast({variant: "destructive", title: "Failed to load shared project."});
            }
        }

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
        setIsGenerating(true);

        let newProject: ProjectFile[] = [];

        if (newProjectType === "ai") {
            if(!newProjectDescription.trim()) {
                toast({ variant: "destructive", title: "Description is required."});
                setIsGenerating(false);
                return;
            }
            const result = await generateReadme({ description: newProjectDescription });
            if(result.error || !result.result) {
                toast({ variant: "destructive", title: "Error generating README", description: result.error });
                newProject = [{ name: "README.md", content: `Project: ${newProjectDescription}` }];
            } else {
                newProject = [{ name: "README.md", content: result.result.readme }];
            }
        } else if (newProjectType === "website") {
            newProject = [...websiteTemplate];
        } else if (newProjectType === "empty") {
            newProject = [{ name: "script.js", content: ""}];
        }
        
        setProjectFiles(newProject);
        setActiveFileIndex(0);
        setIsGenerating(false);
        setNewProjectDescription("");
        setIsNewProjectModalOpen(false);
    }

    const addNewFile = (extension: 'html' | 'css' | 'js' | 'txt') => {
        let defaultContent = '';
        if (extension === 'html') {
            defaultContent = `<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Hello, World!</h1>
    <script src="script.js"></script>
</body>
</html>`;
        }
        const newFileName = extension === 'html' ? 'index.html' : `new-file-${projectFiles.length}.${extension}`;
        
        setProjectFiles([...projectFiles, { name: newFileName, content: defaultContent}]);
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

    const handleOpenPreview = () => {
        const htmlFile = projectFiles.find(f => f.name.endsWith('.html'))?.content || '';
        const cssFile = projectFiles.find(f => f.name.endsWith('.css'))?.content || '';
        const jsFile = projectFiles.find(f => f.name.endsWith('.js'))?.content || '';
        
        const srcDoc = `
            <html>
                <head>
                    <style>${cssFile}</style>
                </head>
                <body>
                    ${htmlFile}
                    <script>${jsFile}</script>
                </body>
            </html>
        `;
        setPreviewContent(srcDoc);
        setIsPreviewOpen(true);
    };
    
    const clearConsole = () => {
        setOutput([]);
    }

    const handleCodeChange = (content: string) => {
        const updatedFiles = [...projectFiles];
        updatedFiles[activeFileIndex].content = content;
        setProjectFiles(updatedFiles);
    }

    const openRenameModal = (index: number) => {
        setFileToRenameIndex(index);
        setNewFileName(projectFiles[index].name);
        setIsRenameModalOpen(true);
    };

    const handleRenameFile = () => {
        if (fileToRenameIndex === null || !newFileName.trim()) return;
        const updatedFiles = [...projectFiles];
        updatedFiles[fileToRenameIndex].name = newFileName;
        setProjectFiles(updatedFiles);
        setIsRenameModalOpen(false);
        setFileToRenameIndex(null);
        setNewFileName("");
    };

    const handleDeleteFile = (index: number) => {
        const newFiles = projectFiles.filter((_, i) => i !== index);
        setProjectFiles(newFiles);
        if (activeFileIndex >= index) {
            setActiveFileIndex(Math.max(0, activeFileIndex - 1));
        }
    };

    const handleShareProject = () => {
        try {
            const projectString = JSON.stringify(projectFiles);
            const encodedProject = btoa(projectString);
            const url = new URL(window.location.href);
            url.searchParams.set('project', encodedProject);
            navigator.clipboard.writeText(url.toString());
            toast({title: "Link Copied!", description: "Shareable project link copied to clipboard."});
        } catch(e) {
            toast({variant: 'destructive', title: 'Error', description: 'Could not share the project.'})
        }
    }

    const handleDownloadProject = async () => {
        const zip = new JSZip();
        projectFiles.forEach(file => {
            zip.file(file.name, file.content);
        });
        try {
            const content = await zip.generateAsync({ type: "blob" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(content);
            link.download = "playground-project.zip";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast({ title: "Project Downloading!" });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Could not create project ZIP." });
        }
    }

    const activeFile = projectFiles[activeFileIndex];

    if (isLoading) {
        return <div className="flex justify-center items-center h-80"><Loader className="animate-spin" /></div>
    }

    return (
        <>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="md:col-span-1 flex flex-col gap-2">
                <Button onClick={() => setIsNewProjectModalOpen(true)} size="sm" variant="outline" className="flex-1">
                    <FolderPlus className="mr-2 h-4 w-4" /> New Project
                </Button>
                 <Card className="flex-grow">
                    <CardHeader className="p-2 border-b">
                        <CardTitle className="text-sm">Files</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                        {projectFiles.map((file, index) => (
                             <div key={index} className="flex items-center group">
                                <Button 
                                    variant={index === activeFileIndex ? "secondary" : "ghost"}
                                    className="w-full justify-start h-8 mb-1 flex-1"
                                    onClick={() => setActiveFileIndex(index)}
                                >
                                    {file.name.endsWith('.js') && <FileCode2 className="mr-2 h-4 w-4"/>}
                                    {(file.name.endsWith('.html') || file.name.endsWith('.css')) && <FileCode2 className="mr-2 h-4 w-4"/>}
                                    {file.name.endsWith('.md') && <FileText className="mr-2 h-4 w-4"/>}
                                    {file.name.endsWith('.txt') && <FileText className="mr-2 h-4 w-4"/>}
                                    <span className="truncate">{file.name}</span>
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 opacity-50 group-hover:opacity-100">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem onClick={() => openRenameModal(index)}>
                                            <FilePenLine className="mr-2 h-4 w-4"/> Rename
                                        </DropdownMenuItem>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" className="w-full justify-start h-auto font-normal text-destructive hover:text-destructive px-2 py-1.5 text-sm relative select-none items-center rounded-sm">
                                                    <Trash2 className="mr-2 h-4 w-4"/> Delete
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>This action cannot be undone. This will permanently delete the file "{file.name}".</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDeleteFile(index)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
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
            <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-2">
                 <div className="flex flex-wrap justify-end gap-2">
                    <Button onClick={handleShareProject} size="sm" variant="outline" className="flex-1 sm:flex-none">
                        <Share2 className="mr-2 h-4 w-4" /> Share
                    </Button>
                    <Button onClick={handleDownloadProject} size="sm" variant="outline" className="flex-1 sm:flex-none">
                        <Download className="mr-2 h-4 w-4" /> Download
                    </Button>
                    <Button onClick={saveProject} size="sm" variant="outline" disabled={isSaving || !user} className="flex-1 sm:flex-none">
                        {isSaving ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Saving...' : 'Save Project'}
                    </Button>
                     <Button onClick={handleOpenPreview} size="sm" variant="outline" className="flex-1 sm:flex-none" disabled={!projectFiles.some(f => f.name.endsWith('.html'))}>
                        <Eye className="mr-2 h-4 w-4" /> Preview
                    </Button>
                    <Button onClick={runCode} size="sm" disabled={!projectFiles.some(f => f.name.endsWith('.js'))} className="flex-1 sm:flex-none">
                        <Play className="mr-2 h-4 w-4" />
                        Run JS
                    </Button>
                </div>
                <Textarea
                    value={activeFile?.content || ""}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    className="font-code h-80 rounded-md border bg-muted/50 p-4 text-sm flex-grow"
                    placeholder={!user ? "Please sign in to start coding." : "Write your code here..."}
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

        {/* New Project Dialog */}
        <Dialog open={isNewProjectModalOpen} onOpenChange={setIsNewProjectModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                    <DialogDescription>
                        Choose a template to start your new project.
                    </DialogDescription>
                </DialogHeader>
                <RadioGroup value={newProjectType} onValueChange={(value: "ai" | "website" | "empty") => setNewProjectType(value)} className="grid grid-cols-1 gap-4">
                     <Label htmlFor="type-ai" className={cn("p-4 rounded-md border-2 has-[:checked]:border-primary flex flex-col gap-2 cursor-pointer", newProjectType === 'ai' && "border-primary")}>
                        <div className="flex items-center gap-2">
                            <RadioGroupItem value="ai" id="type-ai" />
                            <span className="font-semibold flex items-center gap-2"><Sparkles className="text-primary"/> AI-Generated README</span>
                        </div>
                        <p className="text-sm text-muted-foreground ml-6">Describe your project, and AI will create a README.md file for you.</p>
                        {newProjectType === "ai" && (
                            <div className="ml-6 mt-2">
                                <Input 
                                    value={newProjectDescription} 
                                    onChange={e => setNewProjectDescription(e.target.value)} 
                                    placeholder="e.g., A simple to-do list app"
                                />
                            </div>
                        )}
                    </Label>
                    <Label htmlFor="type-website" className={cn("p-4 rounded-md border-2 has-[:checked]:border-primary flex flex-col gap-2 cursor-pointer", newProjectType === 'website' && "border-primary")}>
                        <div className="flex items-center gap-2">
                            <RadioGroupItem value="website" id="type-website" />
                            <span className="font-semibold flex items-center gap-2"><FileCode2 /> Basic Website</span>
                        </div>
                         <p className="text-sm text-muted-foreground ml-6">Includes `index.html`, `style.css`, and `script.js` files to get you started.</p>
                    </Label>
                     <Label htmlFor="type-empty" className={cn("p-4 rounded-md border-2 has-[:checked]:border-primary flex flex-col gap-2 cursor-pointer", newProjectType === 'empty' && "border-primary")}>
                         <div className="flex items-center gap-2">
                            <RadioGroupItem value="empty" id="type-empty" />
                            <span className="font-semibold flex items-center gap-2"><FileText /> Empty Project</span>
                        </div>
                         <p className="text-sm text-muted-foreground ml-6">Starts with a single, empty `script.js` file.</p>
                    </Label>
                </RadioGroup>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsNewProjectModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateNewProject} disabled={isGenerating}>
                        {isGenerating && <Loader className="mr-2 h-4 w-4 animate-spin"/>}
                        {isGenerating ? 'Generating...' : 'Create Project'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

         {/* Rename File Dialog */}
        <Dialog open={isRenameModalOpen} onOpenChange={setIsRenameModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rename File</DialogTitle>
                </DialogHeader>
                <div className="space-y-2">
                    <Label htmlFor="new-file-name">New file name</Label>
                    <Input id="new-file-name" value={newFileName} onChange={e => setNewFileName(e.target.value)} />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsRenameModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleRenameFile}>Rename</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
            <DialogContent className="w-[95vw] h-[85vh] max-w-none">
                <DialogHeader>
                    <DialogTitle>Live Preview</DialogTitle>
                </DialogHeader>
                <div className="h-full w-full border rounded-md">
                    <iframe
                        srcDoc={previewContent}
                        title="Live Preview"
                        className="w-full h-full"
                        sandbox="allow-scripts"
                    />
                </div>
            </DialogContent>
        </Dialog>
        </>
    );
}

    