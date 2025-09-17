

"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Loader, Save, FilePlus, FolderPlus, FileText, FileCode2, MoreVertical, FilePenLine, Share2, Download, Eye, Bot, Sparkles, Upload, Folder, Star, Bug, Clipboard, ClipboardCheck } from 'lucide-react';
import * as icons from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged, User } from 'firebase/auth';
import { generateReadme, debugCodeAction } from './actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import JSZip from 'jszip';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ScrollArea } from '@/components/ui/scroll-area';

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
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100 text-gray-800 p-8">
    <h1 class="text-3xl font-bold text-blue-600">Welcome to My Website!</h1>
    <p class="mt-2">This is a paragraph styled with Tailwind CSS.</p>
    <button class="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-700">Click me</button>
    <script src="script.js"></script>
</body>
</html>`
    },
    {
        name: "style.css",
        content: `/* You can add custom CSS here if needed */
body {
    font-family: sans-serif;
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

    // New Folder state
    const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");

    // Rename file state
    const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
    const [fileToRenameIndex, setFileToRenameIndex] = useState<number | null>(null);
    const [newFileName, setNewFileName] = useState("");

    // Preview state
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewContent, setPreviewContent] = useState('');
    
    // Advanced Editor Payment State
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isPaymentConfirmOpen, setIsPaymentConfirmOpen] = useState(false);
    const [paymentWhatsappLink, setPaymentWhatsappLink] = useState('');
    const [paymentFormData, setPaymentFormData] = useState({ name: '', email: '', transactionId: '' });
    const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
    
    // AI Debugger State
    const [isDebuggerOpen, setIsDebuggerOpen] = useState(false);
    const [debuggerResult, setDebuggerResult] = useState<{ analysis: string; correctedCode?: string } | null>(null);
    const [isDebugging, setIsDebugging] = useState(false);

    // Icon Library State
    const [iconSearch, setIconSearch] = useState("");

    const { toast } = useToast();
    const importZipRef = useRef<HTMLInputElement>(null);

     useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);
            if (currentUser) {
                loadProject(currentUser);
                setPaymentFormData(prev => ({...prev, name: currentUser.displayName || '', email: currentUser.email || ''}));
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
    
    const handleCreateFolder = () => {
        if (!newFolderName.trim()) {
            toast({ variant: 'destructive', title: 'Folder name cannot be empty.' });
            return;
        }
        const folderName = newFolderName.trim();
        // Create a placeholder file inside the folder
        const placeholderFile = { name: `${folderName}/.placeholder`, content: '' };
        setProjectFiles([...projectFiles, placeholderFile]);
        setNewFolderName("");
        setIsNewFolderModalOpen(false);
        // A more robust solution would render a proper tree view, but this is a simple start.
        toast({ title: "Folder created", description: "A placeholder file was added to create the folder."});
    };

    const handleImportZip = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const zip = new JSZip();
        try {
            const content = await zip.loadAsync(file);
            const files: ProjectFile[] = [];
            for (const filename in content.files) {
                if (!content.files[filename].dir) {
                    const fileContent = await content.files[filename].async('string');
                    files.push({ name: filename, content: fileContent });
                }
            }
            if (files.length > 0) {
                setProjectFiles(files);
                setActiveFileIndex(0);
                toast({ title: 'Project Imported', description: `Successfully imported ${files.length} files.` });
            } else {
                toast({ variant: 'destructive', title: 'Empty ZIP', description: 'The selected ZIP file is empty.' });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Import Failed', description: 'Could not read the ZIP file.' });
        }
    };


    const addNewFile = (extension: 'html' | 'css' | 'js' | 'txt') => {
        let defaultContent = '';
        if (extension === 'html') {
            defaultContent = `<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="style.css">
    <script src="https://cdn.tailwindcss.com"></script>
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
                    <script src="https://cdn.tailwindcss.com"></script>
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
    };
    
    const handleAdvancedEditorPaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmittingPayment(true);
        try {
             // Save to Firestore
            await addDoc(collection(db, "editorRequests"), {
                studentName: paymentFormData.name,
                studentEmail: paymentFormData.email,
                transactionId: paymentFormData.transactionId,
                status: 'Pending',
                createdAt: serverTimestamp()
            });

            // Create WhatsApp link
            const message = `
*Advanced Editor Payment Submission*

*Full Name:* ${paymentFormData.name}
*Email:* ${paymentFormData.email}
*Transaction ID/Ref:* ${paymentFormData.transactionId}

Please attach the receipt screenshot.
            `;
            const encodedMessage = encodeURIComponent(message);
            const link = `https://wa.me/2348081428591?text=${encodedMessage}`;
            setPaymentWhatsappLink(link);
            
            setIsPaymentModalOpen(false);
            setIsPaymentConfirmOpen(true);
        } catch (error) {
            toast({ variant: "destructive", title: "Submission Failed", description: "Could not save your request. Please try again."})
        } finally {
            setIsSubmittingPayment(false);
        }
    };

    const handleAdvancedTabClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        const isAdmin = user?.email === "aziptechinc@gmail.com";
        // In a real app, you'd also check if the user has paid via a Firestore field.
        const hasPaid = false; 
        
        if (isAdmin || hasPaid) {
            // Allow access, do nothing to prevent tab switch
        } else {
            // Prevent the tab from switching and open the modal
            e.preventDefault();
            setIsPaymentModalOpen(true);
        }
    };

    const handleDebugWithAI = async () => {
        if (!activeFile) return;

        setIsDebugging(true);
        setIsDebuggerOpen(true);
        setDebuggerResult(null);

        const fileExtension = activeFile.name.split('.').pop() || 'text';
        const languageMap: { [key: string]: string } = {
            js: 'JavaScript',
            html: 'HTML',
            css: 'CSS',
            md: 'Markdown',
        };
        
        const result = await debugCodeAction({
            code: activeFile.content,
            language: languageMap[fileExtension] || 'plaintext',
        });

        if (result.error || !result.result) {
            toast({ variant: 'destructive', title: 'AI Debugger Error', description: result.error });
            setDebuggerResult({ analysis: `Error: ${result.error}` });
        } else {
            setDebuggerResult(result.result);
        }
        
        setIsDebugging(false);
    };

    const applyCorrectedCode = () => {
        if (debuggerResult?.correctedCode) {
            handleCodeChange(debuggerResult.correctedCode);
            setIsDebuggerOpen(false);
            toast({ title: "Code Applied", description: "The corrected code has been applied to your file." });
        }
    };
    
    const allIcons = Object.keys(icons).filter(key => key !== 'createLucideIcon' && key !== 'icons');
    const filteredIcons = useMemo(() => 
        allIcons.filter(iconName => iconName.toLowerCase().includes(iconSearch.toLowerCase())),
        [iconSearch]
    );

    const activeFile = projectFiles[activeFileIndex];

    if (isLoading) {
        return <div className="flex justify-center items-center h-80"><Loader className="animate-spin" /></div>
    }

    return (
        <>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="md:col-span-1 flex flex-col gap-2">
                 <div className="flex gap-2">
                    <Button onClick={() => setIsNewProjectModalOpen(true)} size="sm" variant="outline" className="flex-1">
                        <FolderPlus className="mr-2 h-4 w-4" /> New Project
                    </Button>
                    <input type="file" ref={importZipRef} onChange={handleImportZip} accept=".zip" className="hidden" />
                    <Button onClick={() => importZipRef.current?.click()} size="sm" variant="outline" className="flex-1">
                        <Upload className="mr-2 h-4 w-4" /> Import ZIP
                    </Button>
                </div>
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
                                    {file.name.includes('/') && !file.name.endsWith('.placeholder') && <Folder className="mr-2 h-4 w-4 text-yellow-500"/>}
                                    <span className="truncate">{file.name.replace(/\/$/, '')}</span>
                                </Button>
                                {!file.name.endsWith('.placeholder') && (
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
                                )}
                            </div>
                        ))}
                        <div className="flex gap-2 mt-2">
                             <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="outline" className="w-full"><FilePlus className="mr-2 h-4 w-4" /> Add File</Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => addNewFile('js')}>JavaScript (.js)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => addNewFile('html')}>HTML (.html)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => addNewFile('css')}>CSS (.css)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => addNewFile('txt')}>Text (.txt)</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                             <Button size="sm" variant="outline" className="w-full" onClick={() => setIsNewFolderModalOpen(true)}>
                                <FolderPlus className="mr-2 h-4 w-4" /> Add Folder
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-2">
                 <div className="flex flex-wrap justify-end gap-2">
                    <Button onClick={handleDebugWithAI} size="sm" variant="outline" className="flex-1 sm:flex-none" disabled={!activeFile || isDebugging}>
                        {isDebugging ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Bug className="mr-2 h-4 w-4"/>}
                        Debug with AI
                    </Button>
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
                 <Tabs defaultValue="editor" className="h-80 flex flex-col">
                    <TabsList className="w-full justify-start">
                        <TabsTrigger value="editor">Editor</TabsTrigger>
                        <TabsTrigger value="icons">Icon Library</TabsTrigger>
                        <TabsTrigger value="advanced" onMouseDown={(e) => {
                             const isAdmin = user?.email === "aziptechinc@gmail.com";
                             const hasPaid = false; // Placeholder
                             if (!isAdmin && !hasPaid) e.preventDefault();
                        }} onClick={(e) => handleAdvancedTabClick(e)}>
                            <Star className="mr-2 h-4 w-4 text-amber-500"/>
                             Advanced Editor
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="editor" className="flex-grow mt-2">
                        <Textarea
                            value={activeFile?.content || ""}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            className="font-code h-full rounded-md border bg-muted/50 p-4 text-sm flex-grow"
                            placeholder={!user ? "Please sign in to start coding." : "Write your code here..."}
                            disabled={!user || !activeFile}
                        />
                    </TabsContent>
                    <TabsContent value="icons" className="flex-grow mt-2 flex flex-col gap-2">
                        <Input placeholder="Search icons..." value={iconSearch} onChange={e => setIconSearch(e.target.value)} />
                        <ScrollArea className="h-64 border rounded-md p-2">
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                {filteredIcons.map(iconName => {
                                    const IconComponent = (icons as any)[iconName];
                                    const [copied, setCopied] = useState(false);
                                    
                                    const copyToClipboard = (text: string) => {
                                        navigator.clipboard.writeText(text);
                                        setCopied(true);
                                        toast({ title: `Copied "${text}"`});
                                        setTimeout(() => setCopied(false), 2000);
                                    }

                                    return (
                                        <DropdownMenu key={iconName}>
                                            <DropdownMenuTrigger asChild>
                                                <button className="flex flex-col items-center justify-center gap-1 p-2 rounded-md hover:bg-muted text-muted-foreground aspect-square">
                                                    <IconComponent className="h-6 w-6" />
                                                    <p className="text-xs truncate w-full text-center">{iconName}</p>
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => copyToClipboard(iconName)}>Copy Name</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => copyToClipboard(`<${iconName} />`)}>Copy JSX</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )
                                })}
                            </div>
                        </ScrollArea>
                    </TabsContent>
                     <TabsContent value="advanced" className="flex-grow mt-2">
                        <div className="h-full flex flex-col items-center justify-center bg-muted/50 rounded-md border text-center p-4">
                           <Star className="h-10 w-10 text-amber-400 mb-4"/>
                           <h3 className="text-lg font-bold">Advanced Editor Locked</h3>
                           <p className="text-muted-foreground text-sm max-w-sm">
                               Upgrade to unlock the advanced editor with features like code completion, syntax highlighting, and integrated debugging.
                           </p>
                            <Button className="mt-4" onClick={() => setIsPaymentModalOpen(true)}>
                                Unlock Now for ₦5,000
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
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
                         <p className="text-sm text-muted-foreground ml-6">Includes `index.html`, `style.css`, and `script.js` files with Tailwind CSS.</p>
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
        
        {/* AI Debugger Dialog */}
        <Dialog open={isDebuggerOpen} onOpenChange={setIsDebuggerOpen}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>AI Code Debugger</DialogTitle>
                    <DialogDescription>
                       AI analysis of your code. Review the suggestions and apply the corrected code if you wish.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 max-h-[60vh] overflow-y-auto">
                    {isDebugging ? (
                        <div className="flex items-center justify-center h-40">
                             <Loader className="mr-2 h-6 w-6 animate-spin"/> Loading Analysis...
                        </div>
                    ) : debuggerResult ? (
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2">Analysis</h3>
                                <div className="prose dark:prose-invert prose-sm max-w-full p-4 border rounded-md bg-muted/50">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{debuggerResult.analysis}</ReactMarkdown>
                                </div>
                            </div>
                             {debuggerResult.correctedCode && (
                                <div>
                                    <h3 className="font-semibold mb-2">Corrected Code</h3>
                                    <div className="prose dark:prose-invert prose-sm max-w-full p-4 border rounded-md bg-muted/50">
                                       <pre><code>{debuggerResult.correctedCode}</code></pre>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsDebuggerOpen(false)}>Close</Button>
                    {debuggerResult?.correctedCode && (
                        <Button onClick={applyCorrectedCode}>Apply Corrected Code</Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        {/* New Folder Dialog */}
        <Dialog open={isNewFolderModalOpen} onOpenChange={setIsNewFolderModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="space-y-2">
                    <Label htmlFor="new-folder-name">Folder name</Label>
                    <Input id="new-folder-name" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsNewFolderModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateFolder}>Create Folder</Button>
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
            <DialogContent className="w-screen h-screen max-w-full p-0 sm:p-4">
                <DialogHeader className="p-4 border-b">
                    <DialogTitle>Live Preview</DialogTitle>
                </DialogHeader>
                <div className="h-full w-full bg-white">
                    <iframe
                        srcDoc={previewContent}
                        title="Live Preview"
                        className="w-full h-full"
                        sandbox="allow-scripts"
                    />
                </div>
            </DialogContent>
        </Dialog>

         {/* Advanced Editor Payment Dialog */}
        <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Unlock Advanced Editor</DialogTitle>
                    <DialogDescription>
                        To access the advanced editor, please make a payment of ₦5,000.
                    </DialogDescription>
                </DialogHeader>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Bank Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                        <p><strong>Account Number:</strong> <span className="font-mono text-primary">6118503261</span></p>
                        <p><strong>Bank:</strong> <span className="font-mono text-primary">OPay</span></p>
                        <p><strong>Account Name:</strong> <span className="font-mono text-primary">POMARI OSAIN JUSTIN</span></p>
                    </CardContent>
                </Card>
                <form onSubmit={handleAdvancedEditorPaymentSubmit} className="space-y-4">
                    <p className="text-sm text-muted-foreground">After payment, please fill the form below to confirm.</p>
                     <div className="space-y-2">
                        <Label htmlFor="adv-name">Full Name</Label>
                        <Input id="adv-name" value={paymentFormData.name} onChange={e => setPaymentFormData({...paymentFormData, name: e.target.value})} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="adv-email">Email</Label>
                        <Input id="adv-email" type="email" value={paymentFormData.email} onChange={e => setPaymentFormData({...paymentFormData, email: e.target.value})} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="adv-transactionId">Transaction ID / Reference</Label>
                        <Input id="adv-transactionId" value={paymentFormData.transactionId} onChange={e => setPaymentFormData({...paymentFormData, transactionId: e.target.value})} placeholder="e.g., 9876543210" required />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsPaymentModalOpen(false)} type="button">Cancel</Button>
                        <Button type="submit" disabled={isSubmittingPayment}>
                            {isSubmittingPayment && <Loader className="mr-2 h-4 w-4 animate-spin"/>}
                            Submit
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
        
        <AlertDialog open={isPaymentConfirmOpen} onOpenChange={setIsPaymentConfirmOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Redirecting to WhatsApp</AlertDialogTitle>
                    <AlertDialogDescription>
                        Please click the button below to open WhatsApp and send your pre-filled payment details to the instructor for confirmation. You will need to manually attach your payment receipt.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <Button variant="ghost" onClick={() => setIsPaymentConfirmOpen(false)}>Cancel</Button>
                    <AlertDialogAction asChild>
                        <a href={paymentWhatsappLink} target="_blank" rel="noopener noreferrer">
                            Open WhatsApp
                        </a>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    );
}
