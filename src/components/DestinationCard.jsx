import { ArrowUpRight } from "lucide-react";
import "./DestinationCard.css";

export default function DestinationCard({ destination }) {
  return (
    <article className="destination-page-card">
      <a className="destination-card-image" href={`/destinations/${destination.slug}`} aria-label={`View details for ${destination.name}`}>
        <img src={destination.coverImage?.src || destination.image?.src} alt={destination.coverImage?.alt || destination.image?.alt || destination.name} loading="lazy" />
        <span>{destination.category}</span>
      </a>
      <div className="destination-card-content">
        <h2>{destination.name}</h2>
        <p>{destination.shortDescription || destination.description}</p>
        <a href={`/destinations/${destination.slug}`}>View Details <ArrowUpRight size={17} /></a>
      </div>
    </article>
  );
}
