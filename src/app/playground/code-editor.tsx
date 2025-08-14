
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Trash2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

export function CodeEditor() {
  const [code, setCode] = useState('console.log("Hello, World!");');
  const [output, setOutput] = useState<string[]>([]);

  const runCode = () => {
    setOutput([]);
    const consoleLog = console.log;
    
    // Temporarily override console.log to capture output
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
      consoleLog(...args); // also log to the actual console
    };

    try {
      new Function(code)();
    } catch (err: any) {
      setOutput(prev => [...prev, `Error: ${err.message}`]);
    } finally {
        // Restore original console.log
        console.log = consoleLog;
    }
  };
  
  const clearConsole = () => {
    setOutput([]);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex justify-end gap-2">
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
        />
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
