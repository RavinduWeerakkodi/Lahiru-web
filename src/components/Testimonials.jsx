
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { Star, Plus, X, Loader2 } from 'lucide-react';
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, addDoc, serverTimestamp, where, doc, getDoc } from "firebase/firestore";
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const Testimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const writeButtonRef = useRef(null);

  const [newReview, setNewReview] = useState({
    name: '',
    business: '', // promoting as 'Role / Business'
    location: '',
    rating: 5,
    content: ''
  });

  useEffect(() => {
    // The rules only let visitors read approved reviews, so the query must ask for exactly those.
    // Sorted here because where + orderBy on two fields would need a composite index.
    const q = query(collection(db, "reviews"), where("isVisible", "==", true));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      data.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      setReviews(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching reviews:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleShowMore = () => {
    setVisibleCount(prev => prev + 3);
  };

  const handleShowLess = () => {
    setVisibleCount(3);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReview(prev => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (rating) => {
    setNewReview(prev => ({ ...prev, rating }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Set on the admin Reviews page and enforced by the rules; if unreadable, wait for approval
      const setting = await getDoc(doc(db, "settings", "reviews")).catch(() => null);
      const autoPublish = setting?.data()?.autoPublish === true;
      await addDoc(collection(db, "reviews"), {
        ...newReview,
        createdAt: serverTimestamp(),
        isVisible: autoPublish
      });
      toast({
        title: "Review Submitted!",
        description: autoPublish
          ? "Thank you. Your review is now on our website."
          : "Thank you. Your review will appear here once we approve it.",
      });
      setNewReview({ name: '', business: '', location: '', rating: 5, content: '' });
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error submitting review:", error);
      toast({
        title: "Error",
        description: `Failed to submit review: ${error.message}`,
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section className="py-12 md:py-16 bg-gray-100">
      <div className="container mx-auto px-4">
        <motion.div {...fadeUp} className="md:flex md:items-end md:justify-between md:gap-16">
          <div>
            <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
              What Our <span className="text-[#8B0000]">Clients Say</span>
            </h2>
            <div className="w-24 h-1 bg-[#8B0000] mb-4"></div>
            <p className="text-gray-600 text-base md:text-lg max-w-xl">
              {loading || reviews.length > 0
                ? "Don't just take our word for it - hear from our satisfied customers"
                : 'Bought a machine from us? Be the first to share your experience.'}
            </p>
          </div>

          <Button
            ref={writeButtonRef}
            onClick={() => setIsModalOpen(true)}
            className="mt-6 md:mt-0 shrink-0 bg-[#8B0000] hover:bg-[#660000] text-white"
          >
            <Plus aria-hidden="true" className="w-4 h-4 mr-2" /> Write a Review
          </Button>
        </motion.div>

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-8 md:mt-10">
            {reviews.slice(0, visibleCount).map((testimonial) => (
              <motion.div key={testimonial.id} {...fadeUp} className="bg-white rounded-2xl p-5 md:p-6 flex flex-col">
                <div role="img" aria-label={`${testimonial.rating} out of 5 stars`} className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>

                <p className="text-gray-700 leading-relaxed break-words mb-5">
                  {/* reviews added from the admin page store their text as "comment" */}
                  {testimonial.content || testimonial.comment}
                </p>

                <div className="mt-auto border-t border-gray-200 pt-4">
                  <p className="font-semibold text-gray-900 break-words">{testimonial.name}</p>
                  <p className="text-sm text-gray-600 break-words">
                    {[testimonial.business, testimonial.location].filter(Boolean).join(', ')}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Show More / Show Less Buttons */}
        {!loading && reviews.length > 3 && (
          <div className="flex justify-center mt-8 gap-4">
            {visibleCount < reviews.length && (
              <Button variant="outline" onClick={handleShowMore} className="border-[#8B0000] text-[#8B0000] hover:bg-[#8B0000] hover:text-white">
                Show More
              </Button>
            )}
            {visibleCount > 3 && (
              <Button variant="outline" onClick={handleShowLess} className="border-gray-500 text-gray-600 hover:bg-gray-200">
                Show Less
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      <Dialog.Root open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <Dialog.Content
              aria-describedby={undefined}
              onCloseAutoFocus={() => writeButtonRef.current?.focus()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[#8B0000] text-white">
                <Dialog.Title className="font-bold text-xl">Write a Review</Dialog.Title>
                <button onClick={() => setIsModalOpen(false)} aria-label="Close" className="w-11 h-11 -mr-2 flex items-center justify-center text-white/80 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                  <div className="flex -ml-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingChange(star)}
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        aria-pressed={star === newReview.rating}
                        className="p-1.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0000] transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${star <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="review-name" className="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
                    <input
                      type="text"
                      id="review-name" name="name"
                      value={newReview.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B0000]/20 focus:border-[#8B0000] outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="review-business" className="block text-sm font-medium text-gray-700 mb-1">Business / Role</label>
                    <input
                      type="text"
                      id="review-business" name="business"
                      value={newReview.business}
                      onChange={handleInputChange}
                      className="w-full px-3 h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B0000]/20 focus:border-[#8B0000] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="review-location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    id="review-location" name="location"
                    value={newReview.location}
                    onChange={handleInputChange}
                    className="w-full px-3 h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B0000]/20 focus:border-[#8B0000] outline-none"
                    placeholder="Colombo, Sri Lanka"
                  />
                </div>

                <div>
                  <label htmlFor="review-content" className="block text-sm font-medium text-gray-700 mb-1">Your Review *</label>
                  <textarea
                    id="review-content" name="content"
                    value={newReview.content}
                    onChange={handleInputChange}
                    required
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B0000]/20 focus:border-[#8B0000] outline-none resize-none"
                    placeholder="Share your experience..."
                  ></textarea>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#8B0000] hover:bg-[#660000] text-white"
                  >
                    {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Review'}
                  </Button>
                </div>
              </form>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
};

export default Testimonials;
