import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { TextInput } from "./TextInput";
import { SelectField } from "./SelectField";
import { CreditCard, User } from "lucide-react";
import { PaymentMethod } from "@/services/userService";

const paymentFormSchema = z.object({
  type: z.enum(["credit_card", "mobile_money", "bank_account", "wallet"]),
  lastFour: z.string().min(4).max(4),
  expiryDate: z.string().optional(),
  cardBrand: z.string().optional(),
  holderName: z.string().min(2, { message: "Holder name is required" }),
  isDefault: z.boolean().default(false),
});

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

interface PaymentMethodFormProps {
  paymentMethod?: PaymentMethod;
  onSubmit: (data: PaymentFormValues) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export const PaymentMethodForm: React.FC<PaymentMethodFormProps> = ({
  paymentMethod,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      type: paymentMethod?.type || "credit_card",
      lastFour: paymentMethod?.lastFour || "",
      expiryDate: paymentMethod?.expiryDate || "",
      cardBrand: paymentMethod?.cardBrand || "",
      holderName: paymentMethod?.holderName || "",
      isDefault: paymentMethod?.isDefault || false,
    },
  });

  const paymentTypeOptions = [
    { value: "credit_card", label: "Credit Card" },
    { value: "mobile_money", label: "Mobile Money" },
    { value: "bank_account", label: "Bank Account" },
    { value: "wallet", label: "Digital Wallet" },
  ];

  const cardBrandOptions = [
    { value: "Visa", label: "Visa" },
    { value: "Mastercard", label: "Mastercard" },
    { value: "American Express", label: "American Express" },
  ];

  const watchPaymentType = form.watch("type");
  const isCreditCard = watchPaymentType === "credit_card";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            form={form}
            name="type"
            label="Payment Type"
            placeholder="Select payment type"
            options={paymentTypeOptions}
          />

          <TextInput
            form={form}
            name="lastFour"
            label={isCreditCard ? "Last 4 digits" : "Account last 4 digits"}
            placeholder="1234"
            icon={CreditCard}
          />

          <TextInput
            form={form}
            name="holderName"
            label="Account Holder Name"
            placeholder="John Doe"
            icon={User}
          />

          {isCreditCard && (
            <>
              <TextInput
                form={form}
                name="expiryDate"
                label="Expiry Date"
                placeholder="MM/YYYY"
              />

              <SelectField
                form={form}
                name="cardBrand"
                label="Card Brand"
                placeholder="Select card brand"
                options={cardBrandOptions}
              />
            </>
          )}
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
              : paymentMethod
                ? "Update Payment Method"
                : "Add Payment Method"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
