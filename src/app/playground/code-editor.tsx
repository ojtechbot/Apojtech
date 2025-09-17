
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Loader, Save, FilePlus, FolderPlus, FileText, FileCode2, MoreVertical, FilePenLine, Share2, Download, Eye, Bot, Bug, Upload, Sparkles, Folder, PanelLeft, X } from 'lucide-react';
import * as icons from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from 'firebase/auth';
import { generateReadme, debugCodeAction } from './actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import JSZip from 'jszip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ProjectFile {
    name: string;
    content: string;
}

const initialProject: ProjectFile[] = [{
    name: "script.js",
    content: 'console.log("Hello, World!");'
}];


interface IconDisplayProps {
    iconName: string;
}

const IconDisplay = ({ iconName }: IconDisplayProps) => {
    const { toast } = useToast();
    const IconComponent = (icons as any)[iconName];
    const [copied, setCopied] = useState(false);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: `Copied "${text}"` });
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <DropdownMenu>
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
    );
};

export function CodeEditor() {
    const [projectFiles, setProjectFiles] = useState<ProjectFile[]>(initialProject);
    const [activeFileIndex, setActiveFileIndex] = useState(0);
    const [output, setOutput] = useState<string[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // New Project state
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
    const [newProjectDescription, setNewProjectDescription] = useState("");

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
        
    // AI Debugger State
    const [isDebuggerOpen, setIsDebuggerOpen] = useState(false);
    const [debuggerResult, setDebuggerResult] = useState<{ analysis: string; correctedCode?: string } | null>(null);
    const [isDebugging, setIsDebugging] = useState(false);

    // Main view state
    const [activeView, setActiveView] = useState<'explorer' | 'icons' | 'upload'>('explorer');

    const { toast } = useToast();
    const importZipRef = useRef<HTMLInputElement>(null);

     useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                loadProject(currentUser);
            } else {
                 setIsLoading(false);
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
        } finally {
            setIsLoading(false);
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
        toast({ title: "Folder created"});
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
        } finally {
            // Reset the input value to allow re-uploading the same file
            if(event.target) event.target.value = "";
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
        const jsFile = projectFiles.find(f => f.name.endsWith('.js'));
        if (!jsFile || !jsFile.content) {
            setOutput(["No JavaScript to run."]);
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
            new Function(jsFile.content)();
        } catch (err: any) {
            setOutput(prev => [...prev, `Error: ${err.message}`]);
        } finally {
            console.log = consoleLog;
        }
    };

    const handleOpenPreview = () => {
        const htmlFile = projectFiles.find(f => f.name.endsWith('.html'))?.content || '<body></body>';
        const cssFiles = projectFiles.filter(f => f.name.endsWith('.css')).map(f => f.content).join('\n');
        const jsFiles = projectFiles.filter(f => f.name.endsWith('.js')).map(f => f.content).join('\n');
        
        const srcDoc = `
            <html>
                <head>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>${cssFiles}</style>
                </head>
                ${htmlFile}
                <script>${jsFiles}</script>
            </html>
        `;
        setPreviewContent(srcDoc);
        setIsPreviewOpen(prev => !prev);
    };
    
    const clearConsole = () => setOutput([]);
    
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
        if (activeFileIndex >= newFiles.length) {
            setActiveFileIndex(Math.max(0, newFiles.length - 1));
        } else if (activeFileIndex > index) {
            setActiveFileIndex(activeFileIndex - 1);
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
    
    const activeFile = projectFiles[activeFileIndex];

    if (isLoading) {
        return <div className="flex justify-center items-center h-80"><Loader className="animate-spin" /></div>
    }

    const NavRail = () => (
        <div className="bg-muted/30 border-r p-2 flex flex-col items-center gap-4">
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant={activeView === 'explorer' ? 'secondary' : 'ghost'} size="icon" onClick={() => setActiveView('explorer')}>
                            <Folder />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right"><p>File Explorer</p></TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant={activeView === 'icons' ? 'secondary' : 'ghost'} size="icon" onClick={() => setActiveView('icons')}>
                            <Sparkles />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right"><p>Icon Library</p></TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                         <Button variant={activeView === 'upload' ? 'secondary' : 'ghost'} size="icon" onClick={() => setActiveView('upload')}>
                            <Upload />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right"><p>Upload Project</p></TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </div>
    );
    
    const FileExplorer = () => (
        <Card className="flex-grow rounded-none border-none">
            <CardHeader className="p-2 border-b flex-row items-center justify-between">
                <CardTitle className="text-sm">File Explorer</CardTitle>
                 <div className="flex gap-1">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-7 w-7"><FilePlus className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => addNewFile('js')}>JavaScript (.js)</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addNewFile('html')}>HTML (.html)</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addNewFile('css')}>CSS (.css)</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addNewFile('txt')}>Text (.txt)</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setIsNewFolderModalOpen(true)}>
                        <FolderPlus className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="p-2">
                {projectFiles.map((file, index) => (
                     <div key={index} className="flex items-center group">
                        <Button 
                            variant={index === activeFileIndex ? "secondary" : "ghost"}
                            className="w-full justify-start h-8 mb-1 flex-1"
                            onClick={() => setActiveFileIndex(index)}
                        >
                            {file.name.endsWith('.js') && <FileCode2 className="mr-2 h-4 w-4 text-yellow-500"/>}
                            {file.name.endsWith('.html') && <FileCode2 className="mr-2 h-4 w-4 text-orange-500"/>}
                            {file.name.endsWith('.css') && <FileCode2 className="mr-2 h-4 w-4 text-blue-500"/>}
                            {(file.name.endsWith('.md') || file.name.endsWith('.txt')) && <FileText className="mr-2 h-4 w-4 text-gray-500"/>}
                            {file.name.includes('/') && !file.name.endsWith('.placeholder') && <Folder className="mr-2 h-4 w-4 text-yellow-500"/>}
                            <span className="truncate">{file.name.replace(/\/$/, '')}</span>
                        </Button>
                        {!file.name.endsWith('.placeholder') && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => openRenameModal(index)}>
                                    <FilePenLine className="mr-2 h-4 w-4"/> Rename
                                </DropdownMenuItem>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <button className="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4"/> Delete
                                        </button>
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
            </CardContent>
        </Card>
    );

    const IconLibrary = () => {
        const [iconSearch, setIconSearch] = useState("");
        const allIcons = Object.keys(icons).filter(key => key !== 'createLucideIcon' && key !== 'icons');
        const filteredIcons = useMemo(() => 
            allIcons.filter(iconName => iconName.toLowerCase().includes(iconSearch.toLowerCase())),
            [iconSearch]
        );

        return (
            <div className="flex-grow flex flex-col gap-2 p-2">
                <Input placeholder="Search icons..." value={iconSearch} onChange={e => setIconSearch(e.target.value)} />
                <ScrollArea className="h-full border rounded-md p-2">
                    <div className="grid grid-cols-3 gap-2">
                        {filteredIcons.map(iconName => (
                            <IconDisplay key={iconName} iconName={iconName} />
                        ))}
                    </div>
                </ScrollArea>
            </div>
        )
    };

    const UploadView = () => (
        <div className="flex-grow flex flex-col gap-2 p-4 items-center justify-center text-center">
             <Upload className="h-12 w-12 text-muted-foreground mb-4" />
             <h3 className="font-semibold">Upload Project</h3>
             <p className="text-sm text-muted-foreground">Import a project by uploading a .zip file.</p>
             <input type="file" ref={importZipRef} onChange={handleImportZip} accept=".zip" className="hidden" />
             <Button onClick={() => importZipRef.current?.click()} size="sm" variant="outline" className="mt-4">
                <Upload className="mr-2 h-4 w-4" /> Select ZIP File
            </Button>
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                 <div className="flex gap-2">
                    <Button onClick={() => setIsNewProjectModalOpen(true)} size="sm" variant="outline">
                        <FolderPlus className="mr-2 h-4 w-4" /> New Project
                    </Button>
                </div>
                 <div className="flex flex-wrap justify-end gap-2 flex-1 min-w-[200px]">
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
                        {isSaving ? 'Saving...' : 'Save'}
                    </Button>
                     <Button onClick={handleOpenPreview} size="sm" variant="outline" className="flex-1 sm:flex-none" disabled={!projectFiles.some(f => f.name.endsWith('.html'))}>
                        <Eye className="mr-2 h-4 w-4" />
                        {isPreviewOpen ? 'Close Preview' : 'Preview'}
                    </Button>
                    <Button onClick={runCode} size="sm" disabled={!projectFiles.some(f => f.name.endsWith('.js'))} className="flex-1 sm:flex-none">
                        <Play className="mr-2 h-4 w-4" />
                        Run
                    </Button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[60vh]">
                <div className="lg:col-span-1 flex border rounded-md">
                   <NavRail />
                   <div className="flex-1">
                        {activeView === 'explorer' && <FileExplorer />}
                        {activeView === 'icons' && <IconLibrary />}
                        {activeView === 'upload' && <UploadView />}
                   </div>
                </div>

                <div className={cn("flex flex-col gap-4 h-full", isPreviewOpen ? 'lg:col-span-2' : 'lg:col-span-3')}>
                    <div className="flex-grow">
                        <Textarea
                            value={activeFile?.content || ""}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            className="font-code h-full rounded-md border bg-muted/50 p-4 text-sm flex-grow"
                            placeholder={!user ? "Please sign in to start coding." : "Select a file to start editing..."}
                            disabled={!user || !activeFile}
                        />
                    </div>
                    <div className="h-1/3 flex flex-col">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-sm">Console</h3>
                            <Button onClick={clearConsole} size="sm" variant="outline">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Clear
                            </Button>
                        </div>
                        <div className="font-code h-full rounded-md border bg-muted/50 p-4 text-sm overflow-auto flex-grow">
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

                {isPreviewOpen && (
                    <div className="lg:col-span-1 flex flex-col border rounded-md">
                         <div className="p-2 border-b flex-row items-center justify-between flex">
                            <h3 className="text-sm font-semibold">Web Viewer</h3>
                             <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setIsPreviewOpen(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        <iframe
                            srcDoc={previewContent}
                            title="Live Preview"
                            className="w-full h-full bg-white"
                            sandbox="allow-scripts"
                        />
                    </div>
                )}
            </div>
            {!user && <p className="text-xs text-muted-foreground text-center mt-2">Please sign in to save and load your projects.</p>}

            {/* New Project Dialog */}
            <Dialog open={isNewProjectModalOpen} onOpenChange={setIsNewProjectModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create New Project</DialogTitle>
                        <DialogDescription>
                            Describe your project and let AI generate a README to get you started.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="new-project-description">Project Description</Label>
                        <Textarea
                            id="new-project-description" 
                            value={newProjectDescription} 
                            onChange={e => setNewProjectDescription(e.target.value)} 
                            placeholder="e.g., A simple to-do list app using HTML, CSS, and vanilla JavaScript."
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsNewProjectModalOpen(false)}>Cancel</Button>
                        <Button onClick={async () => {
                            if(!newProjectDescription.trim()) return toast({variant: 'destructive', title: 'Description cannot be empty.'});
                            const result = await generateReadme({ description: newProjectDescription });
                            if (result.error || !result.result) {
                                toast({ variant: 'destructive', title: 'Error', description: result.error });
                            } else {
                                setProjectFiles([{name: 'README.md', content: result.result.readme}]);
                                setActiveFileIndex(0);
                                toast({ title: 'Project Created!' });
                            }
                            setIsNewProjectModalOpen(false);
                            setNewProjectDescription('');
                        }}>
                            Create Project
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
                    <div className="space-y-2 py-4">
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
                    <div className="space-y-2 py-4">
                        <Label htmlFor="new-file-name">New file name</Label>
                        <Input id="new-file-name" value={newFileName} onChange={e => setNewFileName(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsRenameModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleRenameFile}>Rename</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
