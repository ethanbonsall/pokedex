import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import React from 'react';

interface Move {
  name: string;
  type: { name: string };
  power: number | null;
  accuracy: number | null;
  flavor_text_entries: { language: { name: string }; flavor_text: string }[];
}

interface Props {
  move: Move;
}

export const getServerSideProps: GetServerSideProps<Props> = async (
  context
) => {
  const { name } = context.params as { name: string };

  const res = await fetch(`https://pokeapi.co/api/v2/move/${name}`);
  const move = (await res.json()) as Move;

  return {
    props: { move }
  };
};

const MoveDetailPage = ({ move }: Props) => {
  const router = useRouter();

  const flavorText =
    move.flavor_text_entries.find((entry) => entry.language.name === 'en')
      ?.flavor_text || 'No description available.';

  return (
    <div className="flex flex-col items-center p-6 min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-gray-300 dark:bg-gray-700 text-black dark:text-white rounded-lg">
        Back
      </button>

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white capitalize">
        {move.name.replace(/-/g, ' ')}
      </h1>

      <p className="mt-4 text-lg text-gray-700 dark:text-gray-300">
        {flavorText}
      </p>

      <h2 className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
        Details
      </h2>
      <ul className="mt-2 text-gray-700 dark:text-gray-300">
        <li>
          <strong>Type:</strong> {move.type.name}
        </li>
        <li>
          <strong>Power:</strong> {move.power ?? 'N/A'}
        </li>
        <li>
          <strong>Accuracy:</strong> {move.accuracy ?? 'N/A'}
        </li>
      </ul>
    </div>
  );
};

export default MoveDetailPage;
