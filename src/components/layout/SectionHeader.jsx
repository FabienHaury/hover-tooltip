
export default function SectionHeader({
    number,
    eyebrow,
    title,
    description,
}) {
    return (
        <div className="section-header">
            <div className="section-eyebrow">
                <span>{number} - {eyebrow}</span>
            </div>

            <h2>{title}</h2>

            {description && <p>{description}</p>}
        </div>
    );
}
