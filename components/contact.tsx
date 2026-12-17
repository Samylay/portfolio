"use client";
import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input, Textarea } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import { Link } from "@nextui-org/link";

import { SectionHeading, Reveal } from "@/components/section";
import { siteConfig } from "@/config/site";
import { TrackedExternalLink } from "@/components/analytics";

// Messages are relayed to Samy's inbox by Web3Forms. The access key is public
// by design (it only aliases the inbox), so it can live in client code.
const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const FORM_ACCESS_KEY = "2da9264f-0814-42fa-8776-836d5554ff58";

type Status = "idle" | "sending" | "sent" | "error";

const Contact = () => {
  const [status, setStatus] = useState<Status>("idle");
  const [honey, setHoney] = useState("");

  const formik = useFormik({
    initialValues: { firstName: "", email: "", comment: "" },
    validationSchema: Yup.object({
      firstName: Yup.string().required("Required"),
      email: Yup.string().email("Invalid email address").required("Required"),
      comment: Yup.string()
        .min(25, "Must be at least 25 characters")
        .required("Required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      if (honey) {
        setStatus("sent");

        return;
      }
      setStatus("sending");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);

      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: FORM_ACCESS_KEY,
            subject: `Portfolio contact: ${values.firstName}`,
            from_name: "samylayaida.com",
            name: values.firstName,
            email: values.email,
            message: values.comment,
          }),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || String(data.success) === "false") {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
        setStatus("sent");
        resetForm();
      } catch {
        setStatus("error");
      } finally {
        clearTimeout(timer);
      }
    },
  });

  const mailtoFallback = `mailto:layaida.samy@gmail.com?subject=${encodeURIComponent(
    `Hello from ${formik.values.firstName}`,
  )}&body=${encodeURIComponent(
    `${formik.values.comment}\n\n- ${formik.values.firstName} (${formik.values.email})`,
  )}`;

  return (
    <section className="pt-24 sm:pt-28" id="contact">
      <SectionHeading eyebrow="Contact" title="Let's talk" />
      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <div>
            <p className="text-default-600">
              Building something, or stuck on something? Write to me here or
              directly:
            </p>
            <div className="mt-6 flex flex-col gap-3 font-mono text-sm">
              <Link
                className="link-underline text-default-600 hover:text-primary"
                href={siteConfig.links.email}
              >
                layaida.samy@gmail.com
              </Link>
              <TrackedExternalLink
                className="link-underline text-default-600 hover:text-primary"
                href={siteConfig.links.github}
              >
                github.com/Samylay
              </TrackedExternalLink>
              <TrackedExternalLink
                className="link-underline text-default-600 hover:text-primary"
                href={siteConfig.links.linkedin}
              >
                linkedin.com/in/samy-layaida
              </TrackedExternalLink>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form className="space-y-4" onSubmit={formik.handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                errorMessage={
                  formik.touched.firstName && formik.errors.firstName
                }
                isInvalid={
                  formik.touched.firstName && !!formik.errors.firstName
                }
                label="Name"
                variant="bordered"
                {...formik.getFieldProps("firstName")}
              />
              <Input
                errorMessage={formik.touched.email && formik.errors.email}
                isInvalid={formik.touched.email && !!formik.errors.email}
                label="Email"
                type="email"
                variant="bordered"
                {...formik.getFieldProps("email")}
              />
            </div>
            <Textarea
              errorMessage={formik.touched.comment && formik.errors.comment}
              isInvalid={formik.touched.comment && !!formik.errors.comment}
              label="Your message"
              minRows={4}
              variant="bordered"
              {...formik.getFieldProps("comment")}
            />
            <input
              aria-hidden="true"
              autoComplete="off"
              className="hidden"
              name="_honey"
              tabIndex={-1}
              type="text"
              value={honey}
              onChange={(e) => setHoney(e.target.value)}
            />
            <Button
              className="transition-[transform,box-shadow] duration-200 ease-[var(--ease-out-custom)] hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97]"
              color="primary"
              isLoading={status === "sending"}
              radius="full"
              size="lg"
              type="submit"
              variant="shadow"
            >
              {status === "sending" ? "Sending" : "Send message"}
            </Button>
            <p aria-live="polite" className="min-h-[1.5rem] text-sm">
              {status === "sent" && (
                <span className="text-success">
                  Thanks, your message is on its way. I will reply by email.
                </span>
              )}
              {status === "error" && (
                <span className="text-danger">
                  It did not go through.{" "}
                  <Link className="text-sm" href={mailtoFallback}>
                    Send it by email instead
                  </Link>
                  .
                </span>
              )}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
};

export default Contact;
