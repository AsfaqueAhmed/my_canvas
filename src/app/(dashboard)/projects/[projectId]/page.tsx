import Link from 'next/link';
import { ProjectEditorClient } from './ProjectEditorClient';

export default function ProjectEditorPage({ params }: { params: { projectId: string } }) {
  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/projects" className="text-sm underline">
          &larr; Back to projects
        </Link>
        <span className="text-xs text-gray-500">project: {params.projectId} (local Zustand state — M2)</span>
      </div>
      <div className="mx-auto w-fit overflow-auto">
        <ProjectEditorClient />
      </div>
    </main>
  );
}
