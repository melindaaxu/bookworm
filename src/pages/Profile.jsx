import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

export default function Profile() {
    const { username } = useParams();
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false); // true while follow/unfollow is sending

    useEffect(() => {
        let ignore = false;

        api(`/profiles/${encodeURIComponent(username)}`)
        .then((data) => {
            if (!ignore) setProfile(data);
        })
        .catch((err) => {
            if (!ignore) setError(err.message);
        });

        return () => {
            ignore = true;
        };
    }, [username]);

    const toggleFollow = async () => {
        setSaving(true);
        try {
            const { following } = await api(
                `/profiles/${encodeURIComponent(username)}/follow`,
                { method: profile.following ? "DELETE" : "POST" }
            );
            setProfile({ ...profile, following });
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <p>
                <Link to="/friends">← Back to Friends</Link>
            </p>

            {error && <p className="error-text">{error}</p>}
            {!error && !profile && <p>Loading...</p>}

            {profile && (
                <>
                <h1>{profile.username}</h1>
                <p>{profile.bio || "This reader hasn't written a bio yet."}</p>
                
                {profile.isMe ? (
                    <p>This is your profile.</p>
                ) : (
                    <button 
                        type="button"
                        className="button-link"
                        onClick={toggleFollow}
                        disabled={saving}
                    >
                        {profile.following ? "Unfollow" : "Follow"}
                    </button>
                )}

                <h2 className="profile-rankings-title">Ranked books</h2>
                {profile.rankings.length === 0 ? (
                    <p>
                        {profile.isMe ? "You haven't ranked any books yet."
                        : `${profile.username} hasn't ranked any books yet.`}
                    </p>
                ) : (
                    <ol className="library-list">
                        {profile.rankings.map((book) => (
                            <li key={book.id}>
                                <span className="library-rank">{book.position}</span>
                                {book.coverId ? (
                                    <img
                                        src={`https://covers.openlibrary.org/b/id/${book.coverId}-S.jpg`}
                                        alt=""
                                    />
                                ) : (
                                    <span className="search-thumb-empty" />
                                )}
                                <span className="search-text">
                                    <Link to={`/books/${book.id}`}>{book.title}</Link>
                                    <small>{book.author || "Unknown author"}</small>
                                </span>
                            </li>
                        ))}
                    </ol>
                )}
            </>
            )}
        </>
    );
}