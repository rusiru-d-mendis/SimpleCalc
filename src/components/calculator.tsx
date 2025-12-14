"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  History,
  Trash2,
  Divide,
  Minus,
  Plus,
  X as Multiply,
} from "lucide-react";

const formatOperand = (operand: string | null) => {
  if (operand === "Error" || operand === null) return operand;
  if (!operand.includes(".")) {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
      Number(operand)
    );
  }
  const [integer, decimal] = operand.split(".");
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Number(integer)
  )}.${decimal}`;
};

export default function Calculator() {
  const [currentOperand, setCurrentOperand] = useState("0");
  const [previousOperand, setPreviousOperand] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [isOverwrite, setOverwrite] = useState(true);

  const calculate = (): string => {
    const prev = parseFloat(previousOperand || "0");
    const current = parseFloat(currentOperand);
    if (isNaN(prev) || isNaN(current)) return "Error";
    
    let result = 0;

    switch (operation) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "×":
        result = prev * current;
        break;
      case "÷":
        if (current === 0) return "Error";
        result = prev / current;
        break;
      default:
        return currentOperand;
    }
    return String(Number(result.toPrecision(15)));
  };

  const handleNumberClick = (number: string) => {
    if (currentOperand === "Error") return;
    
    if (isOverwrite) {
      setCurrentOperand(number);
      setOverwrite(false);
    } else {
      if (number === "." && currentOperand.includes(".")) return;
      setCurrentOperand((prev) =>
        prev === "0" && number !== "." ? number : prev + number
      );
    }
  };

  const handleOperationClick = (op: string) => {
    if (currentOperand === "Error") return;
    
    if (previousOperand !== null && !isOverwrite) {
      const result = calculate();
      if (result === "Error") {
        setCurrentOperand(result);
        setOverwrite(true);
        return;
      }
      setHistory((prev) => [
        `${formatOperand(previousOperand)} ${operation} ${formatOperand(
          currentOperand
        )} = ${formatOperand(result)}`,
        ...prev,
      ]);
      setPreviousOperand(result);
      setCurrentOperand(result);
    } else {
      setPreviousOperand(currentOperand);
    }
    setOperation(op);
    setOverwrite(true);
  };

  const handleEqualsClick = () => {
    if (operation === null || previousOperand === null || isOverwrite) return;
    const result = calculate();
    if (result === "Error") {
      setCurrentOperand(result);
      setOverwrite(true);
      return;
    }
    setHistory((prev) => [
      `${formatOperand(previousOperand)} ${operation} ${formatOperand(
        currentOperand
      )} = ${formatOperand(result)}`,
      ...prev,
    ]);
    setCurrentOperand(result);
    setPreviousOperand(null);
    setOperation(null);
    setOverwrite(true);
  };

  const allClear = () => {
    setCurrentOperand("0");
    setPreviousOperand(null);
    setOperation(null);
    setOverwrite(true);
  };

  const memoryClear = () => setMemory(0);
  const memoryRecall = () => {
    setCurrentOperand(String(memory));
    setOverwrite(true);
  };
  const memoryAdd = () => {
    if (currentOperand === "Error") return;
    setMemory((prev) => prev + parseFloat(currentOperand));
  };
  
  const clearHistory = () => setHistory([]);

  const buttons = [
    {
      label: "AC",
      handler: allClear,
      className: "text-destructive hover:text-destructive",
      variant: "secondary" as const,
    },
    { label: "MC", handler: memoryClear, variant: "secondary" as const },
    { label: "MR", handler: memoryRecall, variant: "secondary" as const },
    { label: "M+", handler: memoryAdd, variant: "secondary" as const },
    { label: "7", handler: () => handleNumberClick("7") },
    { label: "8", handler: () => handleNumberClick("8") },
    { label: "9", handler: () => handleNumberClick("9") },
    { label: "÷", handler: () => handleOperationClick("÷"), icon: <Divide size={24} />, isOperator: true },
    { label: "4", handler: () => handleNumberClick("4") },
    { label: "5", handler: () => handleNumberClick("5") },
    { label: "6", handler: () => handleNumberClick("6") },
    { label: "×", handler: () => handleOperationClick("×"), icon: <Multiply size={24} />, isOperator: true },
    { label: "1", handler: () => handleNumberClick("1") },
    { label: "2", handler: () => handleNumberClick("2") },
    { label: "3", handler: () => handleNumberClick("3") },
    { label: "-", handler: () => handleOperationClick("-"), icon: <Minus size={24} />, isOperator: true },
    { label: "0", handler: () => handleNumberClick("0") },
    { label: ".", handler: () => handleNumberClick(".") },
    { label: "+", handler: () => handleOperationClick("+"), icon: <Plus size={24} />, isOperator: true },
    { label: "=", handler: handleEqualsClick, isEquals: true },
  ];

  return (
    <TooltipProvider>
      <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 antialiased bg-background font-body">
        <Card className="w-full max-w-xs mx-auto shadow-2xl rounded-3xl overflow-hidden bg-card/90 backdrop-blur-sm border-primary/10">
          <div className="p-4">
            <div className="text-right mb-4 p-4 rounded-xl bg-muted/50 min-h-[100px] flex flex-col justify-end">
              <div className="text-muted-foreground text-lg h-7 opacity-75 truncate" aria-live="polite">
                {formatOperand(previousOperand)} {operation}
              </div>
              <div
                className="text-foreground text-5xl font-semibold break-words"
                style={{ lineHeight: "1.2" }}
              >
                {formatOperand(currentOperand)}
              </div>
            </div>

            <CardContent className="p-0">
              <div className="grid grid-cols-4 gap-2">
                {buttons.map((btn) => (
                  <Button
                    key={btn.label}
                    onClick={btn.handler}
                    variant={
                      btn.isOperator ? "primary" : btn.variant ?? "default"
                    }
                    className={`h-16 text-2xl font-semibold transition-transform transform active:scale-95 ${
                      btn.isEquals ? "bg-accent hover:bg-accent/90 text-accent-foreground" : ""
                    } ${btn.className ?? ""}`}
                  >
                    {btn.icon ? btn.icon : btn.label}
                  </Button>
                ))}
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-center px-1 mb-2">
                  <h3 className="text-base font-semibold flex items-center gap-2 text-muted-foreground">
                    <History size={16} /> History
                  </h3>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={clearHistory} className="h-8 w-8 text-muted-foreground" aria-label="Clear history">
                        <Trash2 size={16} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Clear History</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <ScrollArea className="h-28 w-full rounded-md border p-3 bg-muted/50">
                  {history.length > 0 ? (
                    history.map((entry, index) => (
                      <div
                        key={index}
                        className="text-sm text-right text-muted-foreground border-b border-border/50 py-1.5 last:border-b-0"
                      >
                        {entry.split("=")[0]}=
                        <br />
                        <span className="font-bold text-foreground/80">
                          {entry.split("=")[1]}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-center text-muted-foreground text-sm">
                        Your calculations will appear here.
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </CardContent>
          </div>
        </Card>
        <footer className="text-center mt-6 text-sm text-muted-foreground">
          <p>SimpleCalc by Firebase Studio</p>
        </footer>
      </main>
    </TooltipProvider>
  );
}
