---
layout: post
title: "[AI506] 강의 21 — Advanced Stream Mining"
date: 2023-05-15 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
---


- 원본: [AI506_21_stream_mining_adv.pdf](<../../original/AI506/pdfs/AI506_21_stream_mining_adv.pdf>)
- 페이지 수: 27
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

스트림 마이닝의 확장 주제를 공부하며, 지속적으로 변하는 데이터에서 질의와 요약을 유지하는 문제를 정리했다. 정확한 전체 저장 대신 제한된 공간으로 필요한 통계와 패턴을 추적하는 관점을 복습했다.

---

## 강의자료 원문

### 페이지 1

> AI506: Data Mining
> and Search
> #21: Mining Data Streams (2)
> Kijung Shin
> KAIST AI & EE
> (kijungs@kaist.ac.kr)
> Many slides are borrowed from https://web.stanford.edu/class/cs345a/slides/14-
> streams.pdf and some of them are modified.

### 페이지 2

> Filtering Data Streams
> • Each element of data stream is a tuple
> • Given a list of keys S
> • Determine which tuples of stream are in S
>
> • Obvious solution: Hash table
> ◦ But suppose we do not have enough memory to
> store all of S in a hash table
> ▪E.g., we might be processing millions of filters
> on the same stream
>
>
>
> 2/27

### 페이지 3

> Applications
> • Example: Email spam filtering
> ◦ We know 1 billion “good” email addresses
> ◦ If an email comes from one of these, it is NOT spam
>
> • Publish-subscribe systems
> ◦ You are collecting lots of messages (news articles)
> ◦ People express interest in certain sets of keywords
> ◦ Determine whether each message matches user’s
> interest
>
>
>
> 3/27

### 페이지 4

> First Cut Solution (1)
> • Given a set of keys S that we want to filter
> • Create a bit array B of n bits, initially all 0s
> • Choose a hash function h with range [0,n)
> • Hash each member of s S to one of
> n buckets, and set that bit to 1, i.e., B[h(s)]=1
> • Hash each element a of the stream and output
> only those that hash to bit that was set to 1
> ◦ Output a if B[h(a)] == 1
>
>
>
>
> 4/27

### 페이지 5

> First Cut Solution (2)
> Output the item since it may be in S
> Item hashes to a bucket that at least
> Item one of the items in S hashed to.
> Hash
> func h
>
> 0010001011000 Bit array B
>
> Drop the item.
> It hashes to a bucket set to 0 so it is surely not in S
>
> • Creates false positives but no false negatives
> ◦ If the item is in S we surely output it, if not we
> may still output it 5/27

### 페이지 6

> First Cut Solution (3)
> |S| = 1 billion email addresses
> |B|= 1GB = 8 billion bits
>
> If the email address is in S, then it surely hashes to
> a bucket that has the bit set to 1,
> so it always gets through (no false negatives)
>
> Approximately 1/8 of the bits are set to 1, so
> about 1/8th of the addresses not in S get through to
> the output (false positives)
> ▪Actually, less than 1/8th, because more than one
> address might hash to the same bit
>
> 6/27

### 페이지 7

> Analysis: Throwing Darts (1)
> • More accurate analysis for the number of false
> positives
>
> • Consider: If we throw m darts into n equally likely
> targets, what is the probability that a target gets
> at least one dart?
>
> • In our case:
> ◦ Targets = bits (buckets)
> ◦ Darts = hash values of items
>
>
>
> 7/27

### 페이지 8

> Analysis: Throwing Darts (2)
> • We have m darts, n targets
> • What is the probability that a target gets at least
> one dart?
> Equals 1/e Equivalent
> as n →∞
> n( m / n)
> 1 - (1 – 1/n)
> 1 – e–m/n
> Probability some
> target X not hit
> Probability at
> by a dart
> least one dart
> hits target X
> 8/27

### 페이지 9

> Analysis: Throwing Darts (3)
> • Fraction of 1s in the array B
> = probability of false positive = 1 – e-m/n
>
>
> • Example: 109 darts, 8∙109 targets
> ◦ Fraction of 1s in B = 1 – e-1/8 = 0.1175
> ▪Compare with our earlier estimate: 1/8 = 0.125
>
>
>
>
> 9/27

### 페이지 10

> Roadmap
> • Problem: Filtering Data Streams
> • Solution: Bloom Filter <<
> • Problem: Counting Distinct Elements
> • Solution: Flajolet-Martin Algorithm
> • Summary
>
>
>
>
> 10/48

### 페이지 11

> Bloom Filter
> • Consider: |S| = m, |B| = n
> • Use k independent hash functions h1 ,…, hk
> • Initialization:
> ◦ Set B to all 0s
> ◦ Hash each element s S using each hash function hi, set
> B[hi(s)] = 1 (for each i = 1,.., k) (note: we have a
> single array B)
> • Run-time:
> ◦ When a stream element with key x arrives
> ▪If B[hi(x)] = 1 for all i = 1,..., k then declare that x is in S
> ◦ i.e., x hashes to a bucket set to 1 for all hash functions
> ▪Otherwise discard the element x
> 11/27

### 페이지 12

> Bloom Filter – Analysis
> • What fraction of the bit vector B are 1s?
> ◦ Throwing k∙m darts at n targets
> ◦ So fraction of 1s is (1 – e-km/n)
>
> • But we have k independent hash functions
> and we only let the element x through if all k hash
> element x to a bucket of value 1
>
> • So, false positive probability = (1 – e-km/n)k
>
>
>
>
> 12/27

### 페이지 13

> Bloom Filter – Analysis (2) 0.2
>
> • m = 1 billion, n = 8 billion 0.18
>
> ◦ k = 1: (1 – e-1/8) = 0.1175 0.16
>
>
>
>
> False positive prob.
> ◦ k = 2: (1 – e-1/4)2 = 0.0493 0.14
>
> 0.12
>
> 0.1
>
>
>
> • What happens as we
> 0.08
>
> 0.06
>
> keep increasing k? 0.04
>
> 0.02
> 0 2 4 6 8 10 12 14 16 18 20
>
>
> • “Optimal” value of k: n/m ln(2) Number of hash functions, k
>
> ◦ In our case: Optimal k = 8 ln(2) = 5.54 ≈ 6
> ▪ Error at k = 6: (1 – e-1/6)2 = 0.0235
>
>
>
>
> 13/27

### 페이지 14

> Bloom Filter: Wrap-up
> • Bloom filters guarantee no false negatives, and use
> limited memory
> ◦ Great for pre-processing before more expensive
> checks
> • Suitable for hardware implementation
> ◦ Hash function computations can be parallelized
>
> •Is it better to have 1 big B or k small Bs?
> ◦ It is the same: (1 – e-km/n)k vs. (1 – e-m/(n/k))k
> ◦ But keeping 1 big B is simpler
>
>
> 14/27

### 페이지 15

> Roadmap
> • Problem: Filtering Data Streams
> • Solution: Bloom Filter
> • Problem: Counting Distinct Elements <<
> • Solution: Flajolet-Martin Algorithm
> • Summary
>
>
>
>
> 15/48

### 페이지 16

> Counting Distinct Elements
> • Problem:
> ◦ Data stream consists of a universe of elements
> chosen from a set of size N
> ◦ Maintain a count of the number of distinct
> elements seen so far
>
> • Obvious approach:
> Maintain the set of elements seen so far
> ◦ That is, keep a hash table of all the distinct
> elements seen so far
>
>
>
> 16/27

### 페이지 17

> Applications
> • How many different words are found among the
> Web pages being crawled at a site?
> ◦ Unusually low or high numbers could indicate
> artificial pages (spam?)
>
> • How many different Web pages does each
> customer request in a week?
>
> • How many distinct products have we sold in the
> last week?
>
>
>
> 17/27

### 페이지 18

> Using Small Storage
> • Real problem: What if we do not have space
> to maintain the set of elements seen so far?
>
> • Estimate the count in an unbiased way
>
> • Accept that the count may have a little error, but
> limit the probability that the error is large
>
>
>
>
> 18/27

### 페이지 19

> Roadmap
> • Problem: Filtering Data Streams
> • Solution: Bloom Filter
> • Problem: Counting Distinct Elements
> • Solution: Flajolet-Martin Algorithm <<
> • Summary
>
>
>
>
> 19/48

### 페이지 20

> Flajolet-Martin Approach
> • Pick a hash function h that maps each of the N
> elements to at least log2 N bits
>
> • For each stream element a, let r(a) be the number of
> trailing 0s in h(a)
> ◦ r(a) = position of first 1 counting from the right
> ▪E.g., say h(a) = 12, then 12 is 1100 in binary,
> so r(a) = 2
> • Record R = the maximum r(a) seen
> ◦ R = maxa r(a), over all the items a seen so far
>
> • Estimated number of distinct elements = 2R
>
> 20/27

### 페이지 21

> Why It Works: Intuition
> • Very very rough and heuristic intuition why
> Flajolet-Martin works:
> ◦ h(a) hashes a with equal prob. to any of N values
> ◦ Then h(a) is a sequence of log2 N bits,
> where 2-r fraction of all as have a tail of r zeros
> ▪About 50% of as hash to ***0
> ▪About 25% of as hash to **00
> ▪So, if we saw the longest tail of r=2 (i.e., item hash
> ending *100) then we have probably seen
> about 4 distinct items so far
> ◦ So, it takes to hash about 2r items before we
> see one with zero-suffix of length r
> 21/27

### 페이지 22

> Why It Works: More formally
> • Now we show why Flajolet-Martin works
>
> • Formally, we will show that probability of finding
> a tail of r zeros:
> ◦ Goes to 1 if 𝒎 ≫ 𝟐𝒓
> ◦ Goes to 0 if 𝒎 ≪ 𝟐𝒓
> where 𝒎 is the number of distinct elements
> seen so far in the stream
> • Thus, 2R will almost always be around m!
>
>
>
> 22/27

### 페이지 23

> Why It Works: More formally
> • What is the probability that a given h(a) ends
> in at least r zeros is 2-r
> ◦ h(a) hashes elements uniformly at random
> ◦ Probability that a random number ends in
> at least r zeros is 2-r
> • Then, the probability of NOT seeing a tail
> of length r among m elements:
>
> 𝟏 − 𝟐−𝒓 𝒎
> Prob. all end in Prob. that given h(a) ends
> fewer than r zeros. in fewer than r zeros
>
> 23/27

### 페이지 24

> Why It Works: More formally
> −r m − r 2r ( m 2− r ) − m 2− r
> • Note: (1 − 2 ) = (1 − 2 ) e
> • Prob. of NOT finding a tail of length r is:
> ◦ If m << 2r, then prob. tends to 1
> −r m − m 2− r
> ▪ (1 − 2 )  e = 1 as m/2r→ 0
> ▪So, the probability of finding a tail of length r
> tends to 0
> ◦ If m >> 2r, then prob. tends to 0
> −r m − m 2− r
> ▪ (1 − 2 )  e = 0 as m/2r → 
> ▪So, the probability of finding a tail of length r
> tends to 1
> • Thus, 2R will almost always be around m!
> 24/27

### 페이지 25

> Why It Doesn’t Work
> • E[2R] is actually infinite
> ◦ Probability halves when R → R+1, but value doubles
> • Workaround involves using many hash functions hi
> and getting many samples of Ri
> • How are samples Ri combined?
> ◦ Average? What if one very large value 𝟐𝑹𝒊 ?
> ◦ Median? All estimates are a power of 2
> ◦ Solution:
> ▪Partition your samples into small groups
> ▪Take the median of groups
> ▪Then take the average of the medians
> 25/27

### 페이지 26

> Roadmap
> • Problem: Filtering Data Streams
> • Solution: Bloom Filter
> • Problem: Counting Distinct Elements <<
> • Solution: Flajolet-Martin Algorithm
> • Summary <<
>
>
>
>
> 26/48

### 페이지 27

> Summary
> • Problem 1. Filtering Data Streams
> • Solution: Bloom Filter
> ◦ Guarantee no false negatives
> ◦ Use limited memory
> ◦ Great for pre-processing before expensive checks
> ◦ Suitable for hardware implementation
> • Problem 2. Counting Distinct Elements
> • Solution: Flajolet-Martin Algorithm
> ◦ Use limited memory
>
>
> 27/27
