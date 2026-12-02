import {FunctionComponent} from "react";
import { absoluteSiteUrl } from "./siteUrl";

const PrivacyPolicyJsonLd: FunctionComponent = () => {
	const data = {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name: "سياسة الخصوصية",
		url: absoluteSiteUrl("/privacy-and-policy"),
		description:
			"اطلع على سياسة الخصوصية لمتجر بيع وشراء في أم الفحم. كيف نجمع البيانات، نستخدمها، ونحافظ على سريتها.",
		inLanguage: ["ar", "he", "en"],
		isPartOf: {
			"@type": "WebSite",
			name: "صفقه",
			url: absoluteSiteUrl("/"),
		},
		publisher: {
			"@type": "Organization",
			name: "صفقه",
			logo: {
				"@type": "ImageObject",
				url: absoluteSiteUrl("/myLogo.png"),
			},
		},
		availableLanguage: ["ar", "he", "en"],
		datePublished: "2025-1-06",
		dateModified: "2025-1-06",
	};

	return (
		<script
			type='application/ld+json'
			dangerouslySetInnerHTML={{__html: JSON.stringify(data)}}
		/>
	);
};

export default PrivacyPolicyJsonLd;
