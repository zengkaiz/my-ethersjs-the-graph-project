import { BigInt, BigDecimal, Address } from '@graphprotocol/graph-ts';
import { Transfer as TransferEvent } from '../generated/ERC20/ERC20';
import { ERC20 } from '../generated/ERC20/ERC20';
import { Token, Transfer, User, Transaction } from '../generated/schema';

// 常量
const ZERO_BI = BigInt.fromI32(0);
const ONE_BI = BigInt.fromI32(1);

/**
 * 处理 ERC20 Transfer 事件
 */
export function handleTransfer(event: TransferEvent): void {
  // 获取或创建 Token 实体
  let token = getOrCreateToken(event.address);

  // 获取或创建 User 实体
  let fromUser = getOrCreateUser(event.params.from);
  let toUser = getOrCreateUser(event.params.to);

  // 获取或创建 Transaction 实体
  let transaction = getOrCreateTransaction(event);

  // 创建 Transfer 实体
  let transferId = event.transaction.hash
    .toHexString()
    .concat('-')
    .concat(event.logIndex.toString());

  let transfer = new Transfer(transferId);
  transfer.token = token.id;
  transfer.from = fromUser.id;
  transfer.to = toUser.id;
  transfer.value = event.params.value;
  transfer.valueDecimal = convertToDecimal(event.params.value, token.decimals);
  transfer.timestamp = event.block.timestamp;
  transfer.blockNumber = event.block.number;
  transfer.transaction = transaction.id;
  transfer.save();

  // 更新 Token 统计
  token.transferCount = token.transferCount.plus(ONE_BI);
  token.save();

  // 更新 User 统计
  fromUser.totalSent = fromUser.totalSent.plus(event.params.value);
  fromUser.transactionCount = fromUser.transactionCount.plus(ONE_BI);
  fromUser.save();

  toUser.totalReceived = toUser.totalReceived.plus(event.params.value);
  toUser.transactionCount = toUser.transactionCount.plus(ONE_BI);
  toUser.save();
}

/**
 * 获取或创建 Token 实体
 */
function getOrCreateToken(address: Address): Token {
  let token = Token.load(address.toHexString());

  if (token == null) {
    token = new Token(address.toHexString());
    let contract = ERC20.bind(address);

    // 尝试获取代币信息
    let symbolResult = contract.try_symbol();
    let nameResult = contract.try_name();
    let decimalsResult = contract.try_decimals();
    let totalSupplyResult = contract.try_totalSupply();

    token.symbol = symbolResult.reverted ? 'UNKNOWN' : symbolResult.value;
    token.name = nameResult.reverted ? 'Unknown Token' : nameResult.value;
    token.decimals = decimalsResult.reverted ? 18 : decimalsResult.value;
    token.totalSupply = totalSupplyResult.reverted
      ? ZERO_BI
      : totalSupplyResult.value;
    token.transferCount = ZERO_BI;

    token.save();
  }

  return token as Token;
}

/**
 * 获取或创建 User 实体
 */
function getOrCreateUser(address: Address): User {
  let user = User.load(address.toHexString());

  if (user == null) {
    user = new User(address.toHexString());
    user.totalSent = ZERO_BI;
    user.totalReceived = ZERO_BI;
    user.transactionCount = ZERO_BI;
    user.save();
  }

  return user as User;
}

/**
 * 获取或创建 Transaction 实体
 */
function getOrCreateTransaction(event: TransferEvent): Transaction {
  let transaction = Transaction.load(event.transaction.hash.toHexString());

  if (transaction == null) {
    transaction = new Transaction(event.transaction.hash.toHexString());
    transaction.blockNumber = event.block.number;
    transaction.timestamp = event.block.timestamp;
    transaction.from = event.transaction.from;
    transaction.to = event.transaction.to;
    transaction.gasPrice = event.transaction.gasPrice;
    transaction.gasUsed = event.receipt ? event.receipt!.gasUsed : null;
    transaction.save();
  }

  return transaction as Transaction;
}

/**
 * 将 BigInt 转换为 BigDecimal（考虑小数位数）
 */
function convertToDecimal(amount: BigInt, decimals: i32): BigDecimal {
  let precision = BigInt.fromI32(10)
    .pow(decimals as u8)
    .toBigDecimal();

  return amount.toBigDecimal().div(precision);
}
