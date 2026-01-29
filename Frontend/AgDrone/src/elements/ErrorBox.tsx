import "../css/elements/ErrorBox.css";

export function ErrorBox({ title, description }: { title: string; description?: string | null }) {
    return (
        <div className="error">
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    );
}