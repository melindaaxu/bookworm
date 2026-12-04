import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import RankedBookRow from "../components/RankedBookRow.jsx";

// [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js)
// [GenAI Use] LLM Response Start (profile page with follow button)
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
                            <RankedBookRow key={book.id} book={book} />
                        ))}
                    </ol>
                )}
            </>
            )}
        </>
    );
}
// [GenAI Use] LLM Response End (profile page with follow button)
