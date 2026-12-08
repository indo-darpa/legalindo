import ArticleEditor from '@/components/admin/ArticleEditor';
export const metadata = { title: 'Edit artikel' };
export default async function Page({ params }) {
  const { id } = await params;
  return <ArticleEditor articleId={id} />;
}
