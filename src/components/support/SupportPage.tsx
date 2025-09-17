import React from "react";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail, Phone, MessageSquare, HelpCircle } from "lucide-react";
import ContactForm from "../common/ContactForm";
import FAQAccordion, { FAQ } from "../common/FAQAccordion";

const faqs: FAQ[] = [
  {
    question: "How do I schedule a waste pickup?",
    answer:
      "You can schedule a waste pickup by logging into your account, navigating to the Services page, selecting 'Waste Pickup', and choosing your preferred date and time slot. You can also set up recurring pickups on a weekly, bi-weekly, or monthly basis.",
  },
  {
    question: "What happens if I'm not home during the pickup?",
    answer:
      "If you're not home during the scheduled pickup, our service providers will still collect your waste as long as it's placed in the designated area. You can specify pickup instructions in your service details.",
  },
  {
    question: "How do I track my service provider?",
    answer:
      "Once your service is scheduled and a provider is assigned, you can track their location in real-time through the 'Track Service' feature on your dashboard. You'll also receive notifications when they're on their way and when the service is completed.",
  },
  {
    question: "Can I reschedule a service?",
    answer:
      "Yes, you can reschedule a service up to 24 hours before the scheduled time without any penalty. Simply go to your upcoming services, select the one you want to reschedule, and choose a new date and time.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept various payment methods including credit/debit cards, mobile money, PayPal, and in-app wallet payments. All transactions are secure and you'll receive a digital receipt for every payment.",
  },
  {
    question: "How do I provide feedback about a service?",
    answer:
      "After each service is completed, you'll receive a notification to rate and review your experience. You can also provide feedback through the 'Service History' section of your account at any time.",
  },
];

const SupportPage: React.FC = () => {
  const handleSubmit = (data: any) => {
    console.log("Support form submitted:", data);
    // In a real implementation, this would send the form data to a backend API
    // Show success message
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Support Center
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Get help with your account, services, or any other questions you may
            have
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* FAQ Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Find quick answers to common questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FAQAccordion faqs={faqs} />
              </CardContent>
            </Card>

            <div className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    Contact Information
                  </CardTitle>
                  <CardDescription>Reach out to us directly</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <span>support@borla.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <span>+233 123 456 789</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-muted-foreground" />
                    <span>Live chat available 8am-8pm GMT</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Send Us a Message</CardTitle>
                <CardDescription>
                  Fill out the form below and we'll get back to you as soon as
                  possible
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm onSubmit={handleSubmit} />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SupportPage;
