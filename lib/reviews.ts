export type Review = {
  id: string;
  name: string;
  followers: string;
  avatar: string;
  poster?: string;
  video?: string;
  quote: string;
  videoCaption: string;
  rating: number;
};
const quote =
  "CirklX is one of the most creative digital marketing agencies in Hisar. Their video shoots are professionally planned, and the editing quality is excellent. The team understands the brand before creating content, which makes every reel look unique and engaging.";
const videoCaption =
  "CirklX is one of the most creative digital marketing agencies in Hisar. Their video shoots are professionally planned, and the editing quality is excellent.";
export const legacyReviews: Review[] = [
  {
    id: "review-arjun",
    name: "Arjun Malhotra",
    followers: "112k Followers",
    avatar: "/figma/exact/testimonial-avatar.png",
    poster: "/figma/exact/testimonial-poster.png",
    video: "/video2-opt.mp4",
    quote,
    videoCaption,
    rating: 5,
  },
  {
    id: "review-rohit",
    name: "Rohit Mehta",
    followers: "403k Followers",
    avatar: "/man2.png",
    poster: "/thumb1.webp",
    video: "/video1-opt.mp4",
    quote,
    videoCaption,
    rating: 5,
  },
  {
    id: "review-nikhil",
    name: "Nikhil Sharma",
    followers: "215k Followers",
    avatar: "/man3.png",
    poster: "/thumb4.webp",
    video: "/video3-opt.mp4",
    quote,
    videoCaption,
    rating: 5,
  },
];
