import * as yup from 'yup';
import { useTranslation } from 'react-i18next';

type TFunction = ReturnType<typeof useTranslation>['t'];

export type Gender = 'male' | 'female';

export interface UserRegisterFormValues {
    name: { first: string; last: string };
    phone: { phone_1: string; phone_2?: string };
    address: { city: string; street: string; houseNumber?: string };
    email: string;
    personalEmail: string;
    password: string;
    confirmPassword: string;
    gender: Gender;
    slug: string;
    terms: boolean;
    image: { url?: string; alt?: string };
}

export const registerValidationSchema = (t: TFunction) => {
    return yup.object({
        name: yup.object({
            first: yup
                .string()
                .min(2, t('register.validation.firstNameMinLength'))
                .required(t('register.validation.firstNameRequired')),
            last: yup
                .string()
                .min(2, t('register.validation.lastNameMinLength'))
                .required(t('register.validation.lastNameRequired')),
        }),
        phone: yup.object({
            phone_1: yup
                .string()
                .required(t('register.validation.phone1Required')),
            phone_2: yup.string().notRequired(),
        }),
        address: yup.object({
            city: yup.string().required(t('register.validation.cityRequired')),
            street: yup
                .string()
                .required(t('register.validation.streetRequired')),
            houseNumber: yup.string().notRequired(),
        }),
        email: yup
            .string()
            .email(t('register.validation.emailInvalid'))
            .required(t('register.validation.emailRequired')),
        // Kept for API compatibility; the form has one real email
        // field and submits it for both.
        personalEmail: yup.string().notRequired(),
        password: yup
            .string()
            .min(8, t('register.validation.passwordMin'))
            .required(t('register.validation.passwordRequired')),
        confirmPassword: yup
            .string()
            .oneOf(
                [yup.ref('password')],
                t('register.validation.confirmPasswordMatch'),
            )
            .required(t('register.validation.confirmPasswordRequired')),
        gender: yup.string().required(t('register.validation.genderRequired')),
        slug: yup.string().required(t('register.validation.slugRequired')),
        terms: yup
            .boolean()
            .oneOf([true], t('register.validation.termsRequired')),
        image: yup.object({
            url: yup
                .string()
                .url(t('register.validation.imageUrlInvalid'))
                .notRequired(),
            alt: yup.string().notRequired(),
        }),
    });
};

export const registerInitialValues: UserRegisterFormValues = {
    name: {
        first: '',
        last: '',
    },

    phone: {
        phone_1: '',
        phone_2: '',
    },

    address: {
        city: '',
        street: '',
        houseNumber: '',
    },

    email: '',

    personalEmail: '',

    password: '',

    confirmPassword: '',

    gender: 'male',

    slug: '',

    image: {
        url: '',
        alt: '',
    },

    terms: false,
};
