import { useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import Modal from "./Modal";

export default function InquiryModal({ name, whatsappLink, generalLink, packageName, onClose }) {
  const [submittedLink, setSubmittedLink] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = [
      `Hello ${name},`,
      `Name: ${form.get("name")}`,
      `Country: ${form.get("country")}`,
      `Arrival: ${form.get("arrival")}`,
      `Departure: ${form.get("departure")}`,
      `Guests: ${form.get("guests")}`,
      ...(packageName ? [`Tour package: ${packageName}`] : []),
      `Preferred destinations: ${form.get("destinations")}`,
      `Special requirements: ${form.get("requirements") || "None"}`,
      "I would like to discuss a private tour.",
    ].join("\n");
    setSubmittedLink(whatsappLink(message));
  };

  return (
    <Modal title="Plan your Sri Lankan journey" onClose={onClose}>
      {submittedLink ? (
        <div className="inquiry-ready">
          <p>Your inquiry is ready. Continue in WhatsApp and send the prepared message manually.</p>
          <a className="button gold" href={submittedLink} target="_blank" rel="noreferrer">
            Open WhatsApp <ArrowUpRight size={18} />
          </a>
        </div>
      ) : (
        <form className="inquiry-form" onSubmit={submit}>
          <label>Name<input name="name" required /></label>
          <label>Country<input name="country" required /></label>
          <div className="form-row">
            <label>Arrival date<input name="arrival" type="date" required /></label>
            <label>Departure date<input name="departure" type="date" required /></label>
          </div>
          <label>Number of guests<input name="guests" type="number" min="1" required /></label>
          <label>Preferred destinations<textarea name="destinations" rows={2} required /></label>
          <label>Special requirements<textarea name="requirements" rows={3} /></label>
          {generalLink ? (
            <button className="button gold" type="submit">Prepare WhatsApp Inquiry <MessageCircle size={17} /></button>
          ) : (
            <p className="configuration-note">WhatsApp is not configured yet. Add the number through administrator settings when available.</p>
          )}
        </form>
      )}
    </Modal>
  );
}
