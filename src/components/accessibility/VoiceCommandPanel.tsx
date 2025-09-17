import React, { useState } from "react";
import { useSafeVoiceCommands } from "@/contexts/VoiceCommandContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mic, MicOff, Send, Volume2, VolumeX, HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const VoiceCommandPanel: React.FC = () => {
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    processTextCommand,
    availableCommands,
    lastProcessedCommand,
    errorMessage,
    isSpeaking,
    speak,
  } = useSafeVoiceCommands();

  const [textCommand, setTextCommand] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPanelExpanded, setIsPanelExpanded] = useState(false);

  const handleTextCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textCommand.trim()) {
      processTextCommand(textCommand);
      setTextCommand("");
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex flex-col items-end space-y-2">
        {/* Main floating button */}
        <Button
          onClick={() => setIsPanelExpanded(!isPanelExpanded)}
          className="rounded-full h-12 w-12 bg-primary hover:bg-primary/90 shadow-lg"
          aria-label="Toggle voice command panel"
        >
          {isListening ? (
            <Mic className="h-6 w-6 animate-pulse" />
          ) : (
            <Mic className="h-6 w-6" />
          )}
        </Button>

        {/* Expanded panel */}
        {isPanelExpanded && (
          <div className="bg-background border rounded-lg shadow-lg p-4 w-80 transition-all duration-200 ease-in-out">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Voice & Text Commands</h3>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsHelpOpen(true)}
                      aria-label="Help with voice commands"
                    >
                      <HelpCircle className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View available commands</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Status indicators */}
            <div className="flex space-x-2 mb-2">
              <Badge
                variant={isListening ? "default" : "outline"}
                className="flex items-center space-x-1"
              >
                {isListening ? (
                  <Mic className="h-3 w-3" />
                ) : (
                  <MicOff className="h-3 w-3" />
                )}
                <span>{isListening ? "Listening" : "Microphone Off"}</span>
              </Badge>
              <Badge
                variant={isSpeaking ? "default" : "outline"}
                className="flex items-center space-x-1"
              >
                {isSpeaking ? (
                  <Volume2 className="h-3 w-3" />
                ) : (
                  <VolumeX className="h-3 w-3" />
                )}
                <span>{isSpeaking ? "Speaking" : "Voice Off"}</span>
              </Badge>
            </div>

            {/* Transcript display */}
            {transcript && (
              <div className="bg-muted p-2 rounded-md mb-2 text-sm max-h-20 overflow-y-auto">
                <p className="font-medium">Heard:</p>
                <p className="text-muted-foreground">{transcript}</p>
              </div>
            )}

            {/* Last command and error display */}
            {lastProcessedCommand && (
              <div className="bg-primary/10 p-2 rounded-md mb-2 text-sm">
                <p className="font-medium">Last command:</p>
                <p className="text-primary">{lastProcessedCommand}</p>
              </div>
            )}

            {errorMessage && (
              <div className="bg-destructive/10 p-2 rounded-md mb-2 text-sm">
                <p className="font-medium">Error:</p>
                <p className="text-destructive">{errorMessage}</p>
              </div>
            )}

            {/* Text command input */}
            <form onSubmit={handleTextCommandSubmit} className="flex space-x-2">
              <Input
                value={textCommand}
                onChange={(e) => setTextCommand(e.target.value)}
                placeholder="Type a command..."
                className="flex-1"
              />
              <Button type="submit" size="icon" aria-label="Send command">
                <Send className="h-4 w-4" />
              </Button>
            </form>

            {/* Voice control buttons */}
            <div className="flex justify-between mt-2">
              <Button
                onClick={toggleListening}
                variant={isListening ? "destructive" : "default"}
                size="sm"
                className="flex-1 mr-2"
              >
                {isListening ? (
                  <>
                    <MicOff className="mr-2 h-4 w-4" /> Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="mr-2 h-4 w-4" /> Start Listening
                  </>
                )}
              </Button>
              <Button
                onClick={() =>
                  speak(
                    "Voice commands are active. Say 'help' for a list of commands.",
                  )
                }
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Volume2 className="mr-2 h-4 w-4" /> Test Voice
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Help dialog */}
      <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Available Voice Commands</DialogTitle>
            <DialogDescription>
              You can use these commands with your voice or by typing them.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[300px] mt-4">
            <div className="space-y-2">
              {availableCommands.map((cmd, index) => (
                <div key={index} className="p-2 border rounded-md">
                  <p className="font-medium">"{cmd.command}"</p>
                  <p className="text-sm text-muted-foreground">
                    {cmd.description}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VoiceCommandPanel;
