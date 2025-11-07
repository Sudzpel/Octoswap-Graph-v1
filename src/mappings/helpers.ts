/* eslint-disable prefer-const */
import { Address, BigDecimal, BigInt } from '@graphprotocol/graph-ts'

import { User, DailyActiveUsers, LiquidityPosition, Pair } from '../types/schema'
import { Factory as FactoryContract } from '../types/templates/Pair/Factory'
import { updateDailyActiveUsersCount } from './dayUpdates'

export const ADDRESS_ZERO = '0x0000000000000000000000000000000000000000'
export const FACTORY_ADDRESS = '0xe26dd94f67Ca3615fcaF6062750147F37Df84F7a'

export let ZERO_BI = BigInt.fromI32(0)
export let ONE_BI = BigInt.fromI32(1)
export let ZERO_BD = BigDecimal.fromString('0')
export let ONE_BD = BigDecimal.fromString('1')
export let BI_18 = BigInt.fromI32(18)

export let factoryContract = FactoryContract.bind(Address.fromString(FACTORY_ADDRESS))

// rebass tokens, dont count in tracked volume
export let UNTRACKED_PAIRS: string[] = ['']

export function exponentToBigDecimal(decimals: BigInt): BigDecimal {
  let bd = BigDecimal.fromString('1')
  for (let i = ZERO_BI; i.lt(decimals as BigInt); i = i.plus(ONE_BI)) {
    bd = bd.times(BigDecimal.fromString('10'))
  }
  return bd
}

export function bigDecimalExp18(): BigDecimal {
  return BigDecimal.fromString('1000000000000000000')
}

export function convertEthToDecimal(eth: BigInt): BigDecimal {
  return eth.toBigDecimal().div(exponentToBigDecimal(BI_18))
}

export function convertTokenToDecimal(tokenAmount: BigInt, exchangeDecimals: BigInt): BigDecimal {
  if (exchangeDecimals == ZERO_BI) {
    return tokenAmount.toBigDecimal()
  }
  return tokenAmount.toBigDecimal().div(exponentToBigDecimal(exchangeDecimals))
}

export function equalToZero(value: BigDecimal): boolean {
  const formattedVal = parseFloat(value.toString())
  const zero = parseFloat(ZERO_BD.toString())
  if (zero == formattedVal) {
    return true
  }
  return false
}

export function isNullEthValue(value: string): boolean {
  return value == '0x0000000000000000000000000000000000000000000000000000000000000001'
}

export function createUser(address: Address): void {
  let user = User.load(address.toHexString())
  if (user === null) {
    user = new User(address.toHexString())
    user.save()
  }
}

export function trackDailyActiveUser(address: Address, timestamp: BigInt): void {
  let dayID = timestamp.toI32() / 86400
  let userDayID = dayID
    .toString()
    .concat('-')
    .concat(address.toHexString())

  let dailyActiveUser = DailyActiveUsers.load(userDayID)
  if (dailyActiveUser === null) {
    dailyActiveUser = new DailyActiveUsers(userDayID)
    dailyActiveUser.date = dayID * 86400
    dailyActiveUser.user = address.toHexString()
    dailyActiveUser.save()

    // Update the daily active users count since this is a new user for the day
    updateDailyActiveUsersCount(timestamp)
  }
}

// ---------------------------------------------------------------------------
// Liquidity positions helpers keep LP balances in sync with transfers.
// ---------------------------------------------------------------------------
export function createOrUpdateLiquidityPosition(pairAddress: Address, userAddress: Address): LiquidityPosition {
  let id = pairAddress.toHexString().concat('-').concat(userAddress.toHexString())
  let position = LiquidityPosition.load(id)

  if (position === null) {
    let pair = Pair.load(pairAddress.toHexString())!
    pair.liquidityProviderCount = pair.liquidityProviderCount.plus(ONE_BI)
    pair.save()

    position = new LiquidityPosition(id)
    position.liquidityTokenBalance = ZERO_BD
    position.pair = pairAddress.toHexString()
    position.user = userAddress.toHexString()
  }

  return position as LiquidityPosition
}
