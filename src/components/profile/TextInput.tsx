import React from "react";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LucideIcon } from "lucide-react";

interface TextInputProps {
  form: any;
  name: string;
  label: string;
  placeholder?: string;
  icon?: LucideIcon;
  disabled?: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({
  form,
  name,
  label,
  placeholder,
  icon: Icon,
  disabled = false,
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div className="relative">
            {Icon && (
              <Icon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            )}
            <FormControl>
              <Input
                placeholder={placeholder}
                className={Icon ? "pl-10" : ""}
                disabled={disabled}
                {...field}
              />
            </FormControl>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
