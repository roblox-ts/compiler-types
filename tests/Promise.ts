/// <reference path="../types/core.d.ts" />

type Row = [number, string];
type Pair = LuaTuple<Row>;

declare const pair: Promise<Pair>;
declare const row: Promise<Row>;
declare const scalar: Promise<number>;

const sum: Promise<number> = pair.then((n, s) => n + s.size());
const text: Promise<string> = row.andThen(([n, s]) => s + n);
const increment: Promise<number> = scalar.then(n => n + 1);
const swapped: Promise<LuaTuple<[string, number]>> = pair.then((n, s) => $tuple(s, n));
const chained: Promise<Pair> = scalar.then(() => pair);
const recovered: Promise<Pair> = pair.catch(() => $tuple(7, "eight"));
const forwarded: Promise<Pair> = pair.then(undefined, () => pair);
const fallback: Promise<Pair> = scalar.then(
	n => $tuple(n, "eight"),
	() => $tuple(0, "error"),
);
const tapped: Promise<Pair> = pair.tap((n, s) => print(n, s)).finally(() => print("done"));
const all: Promise<[number, Row]> = Promise.all([pair, row]);
const some: Promise<number[]> = Promise.some([pair], 1);
const first: Promise<number> = Promise.any([pair]);

const [ok, value, label] = pair.await();
if (ok) {
	const n: number = value;
	const s: string = label;
}

const [status, x, y] = pair.awaitStatus();
if (status === "Resolved") {
	const n: number = x;
	const s: string = y;
}

// @ts-expect-error the first argument is a number
pair.then(([n, s]) => n + s.size());
// @ts-expect-error a regular tuple is one argument
row.tap((n, s) => print(n, s));

function forward<P extends Promise<unknown>>(p: P): P {
	return p;
}

function map<P extends Promise<unknown>, R>(p: P, fn: (...args: Promise.Args<Awaited<P>>) => R): Promise<R>;
function map<T, R>(p: Promise<T>, fn: (...args: Promise.Args<T>) => R) {
	// @ts-expect-error an unconstrained T could resolve with multiple values
	p.then(x => x);
	return p.then(fn);
}

const result: Promise<number> = map(forward(pair), (n, s) => n + s.size());
