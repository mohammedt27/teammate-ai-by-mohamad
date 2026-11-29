import { createFileRoute } from '@tanstack/react-router';
import { LandingPage } from '@/components/landing/landing-page';
export const Route = createFileRoute('/')({
 head:()=>({meta:[
  {title:'TEAMMATE AI — لا تبنِ مشروعك وحدك'},
  {name:'description',content:'اعثر على الأشخاص المناسبين، كوّن فريقك، وحوّل أفكارك إلى مشاريع حقيقية مع TEAMMATE AI.'},
  {property:'og:title',content:'TEAMMATE AI — لا تبنِ مشروعك وحدك'},
  {property:'og:description',content:'منصة تجمع الطلاب والمطورين والمبتكرين لاكتشاف المشاريع وتكوين فرق متكاملة.'},
  {property:'og:type',content:'website'},
  {name:'twitter:card',content:'summary_large_image'},
 ]}),
 component:LandingPage,
});
