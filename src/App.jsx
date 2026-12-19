import { useState } from "react";

const INITIAL_POSTS = [
  {
    id: 1,
    author: "@toi",
    caption: "Premier clip : swipe vertical + likes + commentaires",
    mediaType: "gradient",
    mediaUrl: "linear-gradient(160deg, #0f172a 0%, #2563eb 100%)",
    likes: 128,
    liked: false,
    comments: ["Lourd le début !", "On teste ça sur le tel"],
  },
];

export default function App() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newCaption, setNewCaption] = useState("");
  const [newMedia, setNewMedia] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  function toggleLike(id) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = file.type.startsWith("video/") ? "video" : "image";
    const url = URL.createObjectURL(file);
    setNewMedia({ type, url });
  }

  function handlePublish(e) {
    e.preventDefault();
    const caption = newCaption.trim() || "Nouveau clip";
    const post = {
      id: Date.now(),
      author: "@toi",
      caption,
      mediaType: newMedia ? newMedia.type : "gradient",
      mediaUrl: newMedia
        ? newMedia.url
        : "linear-gradient(160deg, #064e3b 0%, #10b981 100%)",
      likes: 0,
      liked: false,
      comments: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewCaption("");
    setNewMedia(null);
    setShowCreate(false);
  }

  function handleAddComment(e) {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean || activeCommentPostId === null) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === activeCommentPostId
          ? { ...p, comments: [...p.comments, clean] }
          : p
      )
    );
    setCommentText("");
  }

  async function sharePost(post) {
    const text = `${post.author} : "${post.caption}"`;
    if (navigator.share) {
      await navigator.share({ title: "Clipflow", text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  }

  const activePost = posts.find((p) => p.id === activeCommentPostId) || null;

  return (
    <div style={{ height: "100vh", background: "#000", color: "#fff", fontFamily: "system-ui, sans-serif", position: "relative" }}>
      <div style={{ height: "100vh", overflowY: "scroll", scrollSnapType: "y mandatory" }}>
        {posts.map((post) => (
          <section
            key={post.id}
            style={{
              height: "100vh",
              scrollSnapAlign: "start",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-end",
              padding: 20,
              paddingBottom: 92,
              boxSizing: "border-box",
              background: post.mediaType === "gradient" ? post.mediaUrl : "#000",
            }}
          >
            {post.mediaType === "image" && (
              <img
                src={post.mediaUrl}
                alt={post.caption}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            {post.mediaType === "video" && (
              <video
                src={post.mediaUrl}
                controls
                playsInline
                loop
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}

            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.35))",
                pointerEvents: "none",
              }}
            />

            <div style={{ position: "relative", zIndex: 2, maxWidth: "76%" }}>
              <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{post.author}</h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.35 }}>{post.caption}</p>
            </div>

            <div
              style={{
                position: "absolute",
                right: 14,
                bottom: 104,
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                alignItems: "center",
              }}
            >
              <button
                type="button"
                onClick={() => toggleLike(post.id)}
                style={{ width: 48, height: 48, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: post.liked ? "#ef4444" : "#fff", fontSize: 22, cursor: "pointer" }}
              >
                ♥
              </button>
              <span style={{ fontSize: 12, marginTop: -10 }}>{post.likes}</span>

              <button
                type="button"
                onClick={() => setActiveCommentPostId(post.id)}
                style={{ width: 48, height: 48, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: "#fff", fontSize: 20, cursor: "pointer" }}
              >
                💬
              </button>
              <span style={{ fontSize: 12, marginTop: -10 }}>{post.comments.length}</span>

              <button
                type="button"
                onClick={() => sharePost(post)}
                style={{ width: 48, height: 48, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: "#fff", fontSize: 19, cursor: "pointer" }}
              >
                ↗
              </button>
              <span style={{ fontSize: 11, marginTop: -10 }}>{copiedId === post.id ? "Copié" : "Partager"}</span>
            </div>
          </section>
        ))}
      </div>

      <nav
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 10,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          padding: "10px 16px",
          background: "rgba(10,10,10,0.92)",
          borderTop: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14 }}>Feed</span>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          style={{ padding: "8px 18px", borderRadius: 999, border: "none", background: "#fff", color: "#000", fontWeight: 800, fontSize: 16, cursor: "pointer" }}
        >
          + Poster
        </button>
        <span style={{ opacity: 0.7, fontSize: 14 }}>0 € MVP</span>
      </nav>

      {showCreate && (
        <div style={{ position: "fixed", inset: 0, zIndex: 20, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "flex-end" }}>
          <form
            onSubmit={handlePublish}
            style={{ width: "100%", background: "#111827", padding: 20, borderTopLeftRadius: 18, borderTopRightRadius: 18, display: "grid", gap: 12, boxSizing: "border-box" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Nouveau clip</strong>
              <button type="button" onClick={() => setShowCreate(false)} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <input type="file" accept="image/*,video/*" onChange={handleFileChange} style={{ color: "#d1d5db" }} />
            <input
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Écris une légende..."
              style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#1f2937", color: "#fff" }}
            />
            <button type="submit" style={{ padding: 12, borderRadius: 10, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Publier
            </button>
          </form>
        </div>
      )}

      {activePost && (
        <div style={{ position: "fixed", inset: 0, zIndex: 20, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "flex-end" }}>
          <div style={{ width: "100%", maxHeight: "65vh", background: "#111827", padding: 20, borderTopLeftRadius: 18, borderTopRightRadius: 18, display: "grid", gap: 12, boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Commentaires ({activePost.comments.length})</strong>
              <button type="button" onClick={() => setActiveCommentPostId(null)} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ overflowY: "auto", display: "grid", gap: 8, maxHeight: "35vh" }}>
              {activePost.comments.map((c, idx) => (
                <div key={idx} style={{ padding: 10, borderRadius: 8, background: "#1f2937", fontSize: 14 }}>{c}</div>
              ))}
            </div>
            <form onSubmit={handleAddComment} style={{ display: "flex", gap: 8 }}>
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ajouter un commentaire..."
                style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#1f2937", color: "#fff" }}
              />
              <button type="submit" style={{ padding: "10px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Envoyer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
