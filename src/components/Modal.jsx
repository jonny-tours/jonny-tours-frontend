import { X } from "lucide-react";
import "./Modal.css";

export default function Modal({ title, onClose, image, children }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(event) => event.stopPropagation()}>
        {image && <img src={image} alt="" className="detail-image" />}
        <div className="detail-copy">
          <button className="modal-close" aria-label="Close" onClick={onClose}><X size={20} /></button>
          <h2 id="modal-title" className="detail-title">{title}</h2>
          {children}
        </div>
      </section>
    </div>
  );
}
