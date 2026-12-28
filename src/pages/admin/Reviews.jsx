
import React, { useEffect, useState } from 'react';
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, deleteDoc, doc, addDoc, serverTimestamp, updateDoc, setDoc } from "firebase/firestore";
import { toast } from "@/components/ui/use-toast";
import { FaTrash, FaStar, FaPlus, FaTimes, FaQuoteLeft } from 'react-icons/fa';

export default function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [autoPublish, setAutoPublish] = useState(null); // null until loaded

    // New Review Form State
    const [newReview, setNewReview] = useState({
        name: "",
        rating: 5,
        comment: "",
        role: "Customer" // e.g. "CEO of X" or just "uu"
    });

    useEffect(() => {
        const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate()
            }));
            // Waiting reviews first; the sort is stable, so each group stays newest first
            data.sort((a, b) => Number(!!a.isVisible) - Number(!!b.isVisible));
            setReviews(data);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching reviews:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => onSnapshot(doc(db, "settings", "reviews"), (snapshot) => {
        setAutoPublish(snapshot.data()?.autoPublish === true);
    }, (error) => {
        console.error("Error fetching review setting:", error);
        toast({ title: "Error", description: "Could not load the publishing setting.", variant: "destructive" });
    }), []);

    const handleAutoPublishToggle = async () => {
        try {
            await setDoc(doc(db, "settings", "reviews"), { autoPublish: !autoPublish });
            toast({
                title: "Saved",
                description: autoPublish ? "New reviews will wait for your approval." : "New reviews will go on the website straight away.",
            });
        } catch (error) {
            console.error("Error saving review setting:", error);
            toast({ title: "Not saved", description: "Could not change the publishing setting. Please try again.", variant: "destructive" });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
            try {
                await deleteDoc(doc(db, "reviews", id));
            } catch (error) {
                console.error("Error deleting review:", error);
            }
        }
    };

    const handleAddReview = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "reviews"), {
                ...newReview,
                createdAt: serverTimestamp(),
                isVisible: true
            });
            setIsModalOpen(false);
            setNewReview({ name: "", rating: 5, comment: "", role: "Customer" });
        } catch (error) {
            console.error("Error adding review:", error);
        }
    };

    const toggleVisibility = async (id, currentStatus) => {
        try {
            await updateDoc(doc(db, "reviews", id), {
                isVisible: !currentStatus
            });
        } catch (error) {
            console.error("Error toggling visibility:", error);
        }
    };

    const pendingCount = reviews.filter((review) => !review.isVisible).length;

    return (
        <div>
            <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-brand-text">Reviews Management</h1>
                    <p className="text-brand-muted mt-1">
                        {pendingCount > 0
                            ? `${pendingCount} waiting for your approval. Customers can't see them yet.`
                            : 'Manage customer testimonials and feedback.'}
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-brand-accent text-brand-bg font-bold min-h-[44px] px-4 rounded-xl hover:bg-brand-accent-light transition-colors"
                >
                    <FaPlus /> Add Review
                </button>
            </div>

            <div className="flex items-center justify-between gap-4 mb-6 p-4 md:px-6 bg-brand-surface border border-zinc-200 rounded-2xl">
                <div>
                    <p id="auto-publish-label" className="font-bold text-brand-text">Publish reviews automatically</p>
                    <p id="auto-publish-help" className="text-sm text-brand-muted mt-1">
                        {autoPublish === null
                            ? "Setting not loaded."
                            : autoPublish
                                ? "On: new reviews go on the website straight away. Reviews already waiting still need approval."
                                : "Off: new reviews wait here until you approve them."}
                    </p>
                </div>
                <button
                    type="button"
                    role="switch"
                    aria-checked={autoPublish === true}
                    aria-labelledby="auto-publish-label"
                    aria-describedby="auto-publish-help"
                    disabled={autoPublish === null}
                    onClick={handleAutoPublishToggle}
                    className="shrink-0 h-11 w-14 flex items-center disabled:opacity-50"
                >
                    <span className={`w-14 h-8 p-1 rounded-full transition-colors ${autoPublish ? "bg-brand-accent" : "bg-zinc-300"}`}>
                        <span className={`block w-6 h-6 rounded-full bg-brand-text transition-transform ${autoPublish ? "translate-x-6" : ""}`} />
                    </span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <p className="text-brand-muted col-span-full text-center py-12">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                    <div className="col-span-full text-center py-12 bg-brand-surface border border-zinc-200 rounded-2xl">
                        <p className="text-brand-muted">No reviews yet. Add one!</p>
                    </div>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className={`relative p-6 rounded-2xl border bg-brand-surface flex flex-col ${review.isVisible ? "border-zinc-200" : "border-brand-accent/60"}`}>
                            <p className={`text-sm font-bold mb-3 ${review.isVisible ? "text-brand-muted" : "text-brand-accent"}`}>
                                {review.isVisible ? "On the website" : "Waiting for approval"}
                            </p>

                            <div className="flex items-center gap-1 text-brand-accent mb-3 text-sm">
                                {[...Array(5)].map((_, i) => (
                                    <FaStar key={i} className={i < review.rating ? "text-brand-accent" : "text-zinc-300"} />
                                ))}
                            </div>

                            <FaQuoteLeft className="text-brand-muted/20 text-4xl absolute top-6 left-6 -z-10" />

                            <p className="text-brand-text opacity-90 mb-4 break-words">{review.content || review.comment}</p>

                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-accent/20 to-brand-accent/5 flex items-center justify-center text-brand-accent font-bold text-xs ring-1 ring-zinc-200">
                                    {review.name.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-brand-text">{review.name}</h4>
                                    <p className="text-xs text-brand-muted">{review.role || [review.business, review.location].filter(Boolean).join(', ')}</p>
                                </div>
                            </div>

                            <div className="mt-auto pt-5 flex gap-2">
                                <button
                                    onClick={() => toggleVisibility(review.id, review.isVisible)}
                                    className={`flex-1 min-h-[44px] rounded-xl font-bold transition-colors ${review.isVisible ? "bg-zinc-200 hover:bg-zinc-300 text-brand-text" : "bg-brand-accent hover:bg-brand-accent-light text-brand-bg"}`}
                                >
                                    {review.isVisible ? "Hide" : "Approve"}
                                </button>
                                <button
                                    onClick={() => handleDelete(review.id)}
                                    aria-label={`Delete review by ${review.name}`}
                                    className="w-11 h-11 flex items-center justify-center rounded-xl text-red-700 hover:bg-red-500/10"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Review Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm">
                    <div className="bg-brand-surface border border-zinc-200 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in-up">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-brand-text">Add New Review</h2>
                            <button onClick={() => setIsModalOpen(false)} aria-label="Close" className="w-11 h-11 inline-flex items-center justify-center text-brand-muted hover:text-brand-text">
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleAddReview} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-brand-muted uppercase mb-1">Customer Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-3 text-brand-text focus:border-brand-accent focus:outline-none transition-colors"
                                    value={newReview.name}
                                    onChange={e => setNewReview({ ...newReview, name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-muted uppercase mb-1">Role / Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Verified Customer"
                                    className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-3 text-brand-text focus:border-brand-accent focus:outline-none transition-colors"
                                    value={newReview.role}
                                    onChange={e => setNewReview({ ...newReview, role: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-muted uppercase mb-1">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setNewReview({ ...newReview, rating: star })}
                                            className={`text-2xl transition-transform active:scale-90 ${star <= newReview.rating ? "text-brand-accent" : "text-zinc-300"}`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-muted uppercase mb-1">Feedback</label>
                                <textarea
                                    required
                                    rows="4"
                                    className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-3 text-brand-text focus:border-brand-accent focus:outline-none transition-colors resize-none"
                                    value={newReview.comment}
                                    onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-brand-accent text-brand-bg font-bold py-3 rounded-xl hover:bg-brand-accent-light transition-colors mt-2"
                            >
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
