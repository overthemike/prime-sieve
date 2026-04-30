class Sieve {
	#cache = new Map();

	NthPrime(n) {
		if (n < 0) {
			throw new RangeError("Input must be a number greather than 0");
		}

		if (n === 0) {
			return 2;
		}

		if (n === 1) {
			return 3;
		}

		// index at 1 instead of 0, so add 1
		const count = n + 1;

		// Rosser's theorem - https://en.wikipedia.org/wiki/Rosser%27s_theorem
		const limit = Math.ceil(
			count * (Math.log(count) + Math.log(Math.log(count))),
		);

		this.#run(limit);

		if (!this.#cache.has(n)) {
			throw new Error(`Failed to find prime at index ${n} with limit ${limit}`);
		}

		return this.#cache.get(n);
	}

	#run(limit) {
		const primes = [2]; // seed with 2 because we only deal with odd numbers
		const size = Math.floor(limit / 2) + 1;
		const isOddComposite = new Uint8Array(size);

		isOddComposite[0] = 1;

		for (let i = 1; i < size; i += 1) {
			if (isOddComposite[i]) continue;

			const prime = i * 2 + 1;
			const primeSquaredIndex = Math.floor((prime * prime - 1) / 2);

			if (primeSquaredIndex >= size) break;

			for (let j = primeSquaredIndex; j < size; j += prime) {
				isOddComposite[j] = 1;
			}
		}

		for (let i = 1; i < size; i += 1) {
			if (!isOddComposite[i]) {
				primes.push(i * 2 + 1);
			}
		}

		this.#cache.clear();
		for (let i = 0; i < primes.length; i += 1) {
			this.#cache.set(i, primes[i]);
		}
	}
}

module.exports = Sieve;
