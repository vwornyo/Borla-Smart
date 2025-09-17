import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { TextInput } from "./TextInput";
import { SelectField } from "./SelectField";
import { MapPin, Home } from "lucide-react";
import { UserAddress } from "@/services/userService";

const addressFormSchema = z.object({
  label: z.string().min(1, { message: "Label is required" }),
  address: z
    .string()
    .min(5, { message: "Address must be at least 5 characters" }),
  city: z.string().min(2, { message: "City is required" }),
  state: z.string().min(2, { message: "State is required" }),
  postalCode: z.string().min(3, { message: "Postal code is required" }),
  country: z.string().min(2, { message: "Country is required" }),
  isDefault: z.boolean().default(false),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

interface AddressFormProps {
  address?: UserAddress;
  onSubmit: (data: AddressFormValues) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export const AddressForm: React.FC<AddressFormProps> = ({
  address,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      label: address?.label || "",
      address: address?.address || "",
      city: address?.city || "",
      state: address?.state || "",
      postalCode: address?.postalCode || "",
      country: address?.country || "",
      isDefault: address?.isDefault || false,
    },
  });

  const labelOptions = [
    { value: "Home", label: "Home" },
    { value: "Work", label: "Work" },
    { value: "Other", label: "Other" },
  ];

  const countryOptions = [
    { value: "Ghana", label: "Ghana" },
    { value: "Nigeria", label: "Nigeria" },
    { value: "Kenya", label: "Kenya" },
    { value: "South Africa", label: "South Africa" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            form={form}
            name="label"
            label="Address Label"
            placeholder="Select a label"
            options={labelOptions}
          />

          <TextInput
            form={form}
            name="address"
            label="Street Address"
            placeholder="123 Main Street"
            icon={MapPin}
          />

          <TextInput
            form={form}
            name="city"
            label="City"
            placeholder="Accra"
            icon={Home}
          />

          <TextInput
            form={form}
            name="state"
            label="State/Region"
            placeholder="Greater Accra"
          />

          <TextInput
            form={form}
            name="postalCode"
            label="Postal Code"
            placeholder="00233"
          />

          <SelectField
            form={form}
            name="country"
            label="Country"
            placeholder="Select a country"
            options={countryOptions}
          />
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : address
                ? "Update Address"
                : "Add Address"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
