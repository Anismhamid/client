// hooks/useUserPosts.ts
import {useEffect, useState} from "react";
import {getCustomerProfilePostsBySlug, getMyPosts} from "../services/postsServices";
import {Posts} from "../interfaces/Posts";

export const useUserPosts = (slug: string, mine = false) => {
	const [userPosts, setUserPosts] = useState<Posts[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!slug) return;

		const fetch = async () => {
			try {
				const products = mine
					? await getMyPosts()
					: await getCustomerProfilePostsBySlug(slug);
				setUserPosts(products);
			} catch {
				setError("Failed to load products");
			} finally {
				setLoading(false);
			}
		};

		fetch();
	}, [slug, mine]);

	return {
		userPosts,
		loading,
		error,
	};
};
