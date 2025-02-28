import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useRouter } from 'next/router';

const PAGE_SIZE = 50;

interface Pokemon {
  name: string;
}

interface PokemonDetails {
  name: string;
  sprites: {
    front_default: string;
  };
}

interface PokeAPIResponse {
  count: number;
  results: Pokemon[];
}

const fetchPokemon = async (page: number): Promise<PokeAPIResponse> => {
  const offset = (page - 1) * PAGE_SIZE;
  const response = await fetch(
    `https://pokeapi.co/api/v2/pokemon?limit=${PAGE_SIZE}&offset=${offset}`
  );
  return (await response.json()) as PokeAPIResponse;
};

const fetchPokemonDetails = async (name: string): Promise<PokemonDetails> => {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
  return (await response.json()) as PokemonDetails;
};

const HomePage = () => {
  const [page, setPage] = useState(1);

  const { data, error, isLoading } = useQuery<PokeAPIResponse, Error>({
    queryKey: ['pokemon', page],
    queryFn: () => fetchPokemon(page),
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (prevData) => prevData
  });

  if (isLoading)
    return <p className="text-center text-xl">Loading Pokémon...</p>;
  if (error)
    return (
      <p className="text-center text-xl text-red-500">
        Error fetching Pokémon.
      </p>
    );

  const totalPages = Math.ceil((data?.count ?? 0) / PAGE_SIZE);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-2 bg-white dark:bg-gray-900 transition-colors duration-300">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        Pokémon List
      </h1>

      <div className="grid grid-cols-10 gap-3 text-center">
        {data?.results?.map((pokemon) => (
          <PokemonCard key={pokemon.name} name={pokemon.name} />
        ))}
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={() => setPage((prev) => prev - 1)}
          disabled={page === 1}
          className="px-5 py-2 bg-gray-300 dark:bg-gray-700 text-black dark:text-white rounded-lg disabled:opacity-50 transition-colors duration-300">
          Previous
        </button>
        <span className="text-lg text-gray-900 dark:text-white">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage((prev) => prev + 1)}
          disabled={page >= totalPages}
          className="px-5 py-2 bg-gray-300 dark:bg-gray-700 text-black dark:text-white rounded-lg disabled:opacity-50 transition-colors duration-300">
          Next
        </button>
      </div>
    </div>
  );
};

const PokemonCard = ({ name }: { name: string }) => {
  const router = useRouter();

  const { data, isLoading } = useQuery<PokemonDetails, Error>({
    queryKey: ['pokemonDetails', name],
    queryFn: () => fetchPokemonDetails(name),
    staleTime: 10000
  });

  return (
    <div
      className="p-4 bg-gray-200 dark:bg-gray-800 rounded-lg shadow-md flex flex-col items-center transition-transform duration-300 hover:scale-110 hover:shadow-xl cursor-pointer"
      onClick={() => router.push(`/pokemon/${name}`)}>
      {isLoading ? (
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-gray-300 dark:bg-gray-700 rounded-full mb-2"></div>
          <div className="w-20 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        </div>
      ) : (
        <>
          {data?.sprites.front_default && (
            <Image
              src={data.sprites.front_default}
              alt={name}
              width={64}
              height={64}
              priority={true}
              className="object-contain"
            />
          )}
          <span className="capitalize text-lg font-semibold mt-2 text-gray-900 dark:text-white">
            {name.replace(/-/g, ' ')}
          </span>
        </>
      )}
    </div>
  );
};

export default HomePage;
