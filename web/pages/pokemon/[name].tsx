import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { Pokemon } from '@/data/models/pokemon';
import { PokemonSpecies } from '@/data/models/pokemon-species';

interface Props {
  pokemon: Pokemon;
  species: PokemonSpecies;
}

export const getServerSideProps: GetServerSideProps<Props> = async (
  context
) => {
  const { name } = context.params as { name: string };

  const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
  const pokemon = (await pokemonRes.json()) as unknown as Pokemon;
  const speciesname = pokemon.species;

  const speciesRes = await fetch(
    `https://pokeapi.co/api/v2/pokemon-species/${speciesname.name}`
  );
  const species = (await speciesRes.json()) as unknown as PokemonSpecies;

  return {
    props: {
      pokemon,
      species
    }
  };
};

const PokemonDetailPage = ({ pokemon, species }: Props) => {
  const router = useRouter();

  const flavorText =
    species.flavor_text_entries.find(
      (entry: { language: { name: string }; flavor_text: string }) =>
        entry.language.name === 'en'
    )?.flavor_text || 'No description available.';

  return (
    <div className="flex flex-col items-center p-6 min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-gray-300 dark:bg-gray-700 text-black dark:text-white rounded-lg">
        Back
      </button>

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white capitalize">
        {pokemon.name}
      </h1>
      <Image
        src={pokemon.sprites.front_default}
        alt={pokemon.name}
        width={150}
        height={150}
        priority
      />

      <p className="mt-4 text-lg text-gray-700 dark:text-gray-300">
        {flavorText}
      </p>
      <h2 className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
        Typing:
      </h2>
      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
        {pokemon.types.map((t) => (
          <div
            className="bg-gray-600 text-white mt-2 px-3 py-1 rounded-md font-bold capitalize"
            key={t.slot}>
            {t.type.name}
          </div>
        ))}
      </div>
      <h2 className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
        Stats
      </h2>
      <table className="mt-2 w-full max-w-md border-collapse border border-gray-400 dark:border-gray-600">
        <thead>
          <tr>
            <th className="border border-gray-400 dark:border-gray-600 px-4 py-2">
              Stat
            </th>
            <th className="border border-gray-400 dark:border-gray-600 px-4 py-2">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {pokemon.stats.map(
            (stat: { stat: { name: string }; base_stat: number }) => (
              <tr key={stat.stat.name}>
                <td className="border border-gray-400 dark:border-gray-600 px-4 py-2 capitalize">
                  {stat.stat.name}
                </td>
                <td className="border border-gray-400 dark:border-gray-600 px-4 py-2">
                  {stat.base_stat}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>

      <h2 className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
        Moves
      </h2>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {pokemon.moves.slice(0, 10).map((move: { move: { name: string } }) => (
          <button
            key={move.move.name}
            onClick={() => router.push(`/move/${move.move.name}`)}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg capitalize hover:bg-gray-800">
            {move.move.name.replace(/-/g, ' ')}
          </button>
        ))}
      </div>
      <div className="mt-2 gap-2">
        {species.evolves_from_species ? (
          <div className="mt-6 text-2xl font-semibold text-gray-900 dark:text-white">
            Evolves from:{' '}
            {species.evolves_from_species.name.charAt(0).toUpperCase() +
              species.evolves_from_species.name.slice(1).replace(/-/g, ' ')}
          </div>
        ) : (
          <div></div>
        )}
      </div>
    </div>
  );
};

export default PokemonDetailPage;
