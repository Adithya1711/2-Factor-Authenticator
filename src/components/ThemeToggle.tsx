
"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const handleToggle = () => {
    if (theme === "dark") {
      setTheme("system");
    } else if (theme === "system") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };

  const themeIcon =
    theme === "dark" ? <Moon /> : theme === "light" ? <Sun /> : <Laptop />;
  
  const tooltipText = 
    theme === 'dark' ? 'Switch to System Mode' :
    theme === 'system' ? 'Switch to Light Mode' :
    'Switch to Dark Mode';


  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" onClick={handleToggle} className="h-8 w-8">
            {themeIcon}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
