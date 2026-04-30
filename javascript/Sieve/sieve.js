class Sieve {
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

		const result = this.#run(limit, n);

		if (result === undefined) {
			throw new Error(`Failed to find prime at index ${n} with limit ${limit}`);
		}

		return result;
	}

	#run(limit, n) {
		const sqrtLimit = Math.floor(Math.sqrt(limit));

		const smallSize = Math.floor(sqrtLimit / 2) + 1;
		const isSmallComposite = new Uint8Array(smallSize);

		// console.log("sqrtLimit:", sqrtLimit);
		// console.log("sqrtLimit | 1:", sqrtLimit | 1);
		// console.log("limit:", limit);

		isSmallComposite[0] = 1;

		for (let i = 1; i < smallSize; i++) {
			if (isSmallComposite[i]) continue;
			const prime = i * 2 + 1;
			const primeSquaredIndex = Math.floor((prime * prime - 1) / 2);
			if (primeSquaredIndex >= smallSize) break;
			for (let j = primeSquaredIndex; j < smallSize; j += prime) {
				isSmallComposite[j] = 1;
			}
		}

		const smallPrimes = [2];
		for (let i = 1; i < smallSize; i++) {
			if (!isSmallComposite[i]) smallPrimes.push(i * 2 + 1);
		}

		const SEGMENT_SIZE = 512 * 1024;
		let count = smallPrimes.length;

		// check if n is already in smallPrimes
		if (n < count) {
			return smallPrimes[n];
		}

		for (let low = sqrtLimit | 1; low <= limit; low += SEGMENT_SIZE * 2) {
			const seg = new Uint8Array(SEGMENT_SIZE);

			for (let pi = 1; pi < smallPrimes.length; pi++) {
				const prime = smallPrimes[pi];
				let start = Math.ceil(low / prime) * prime;
				if (start % 2 === 0) start += prime;
				if (start < low) start += prime * 2;
				for (let j = (start - low) / 2; j < SEGMENT_SIZE; j += prime) {
					seg[j] = 1;
				}
			}

			for (let i = 0; i < SEGMENT_SIZE; i++) {
				const value = low + i * 2;
				if (value > limit) return undefined;
				if (!seg[i]) {
					if (count === n) return value;
					count++;
				}
			}
		}
	}
}

module.exports = Sieve;
