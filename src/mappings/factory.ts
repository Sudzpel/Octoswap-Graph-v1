/* eslint-disable prefer-const */
import { PairCreated } from '../types/Factory/Factory'
import { OctoswapFactory, Pair, Token } from '../types/schema'
import { Pair as PairTemplate } from '../types/templates'
import { FACTORY_ADDRESS, ZERO_BD, ZERO_BI, trackDailyActiveUser } from './helpers'

export function handleNewPair(event: PairCreated): void {
  // Track daily active user for pair creator
  trackDailyActiveUser(event.transaction.from, event.block.timestamp)

  // load factory (create if first exchange)
  let factory = OctoswapFactory.load(FACTORY_ADDRESS)
  if (factory === null) {
    factory = new OctoswapFactory(FACTORY_ADDRESS)
    factory.pairCount = 0
    factory.txCount = ZERO_BI
  }
  factory.pairCount = factory.pairCount + 1
  factory.save()

  // create the tokens
  let token0 = Token.load(event.params.token0.toHexString())
  let token1 = Token.load(event.params.token1.toHexString())

  // fetch info if null
  if (token0 === null) {
    token0 = new Token(event.params.token0.toHexString())

    token0.tradeVolume = ZERO_BD
    token0.totalLiquidity = ZERO_BD
    // token0.allPairs = []
    token0.txCount = ZERO_BI
  }

  // fetch info if null
  if (token1 === null) {
    token1 = new Token(event.params.token1.toHexString())

    token1.tradeVolume = ZERO_BD
    token1.totalLiquidity = ZERO_BD
    // token1.allPairs = []
    token1.txCount = ZERO_BI
  }

  let pair = new Pair(event.params.pair.toHexString()) as Pair
  pair.token0 = token0.id
  pair.token1 = token1.id
  pair.createdAtTimestamp = event.block.timestamp
  pair.createdAtBlockNumber = event.block.number
  pair.txCount = ZERO_BI
  pair.reserve0 = ZERO_BD
  pair.reserve1 = ZERO_BD
  pair.reserveETH = ZERO_BD
  pair.volumeToken0 = ZERO_BD
  pair.volumeToken1 = ZERO_BD
  pair.token0Price = ZERO_BD
  pair.token1Price = ZERO_BD
  pair.totalSupply = ZERO_BD
  pair.liquidityProviderCount = ZERO_BI

  // create the tracked contract based on the template
  PairTemplate.create(event.params.pair)

  // save updated values
  token0.save()
  token1.save()
  pair.save()
  factory.save()
}
