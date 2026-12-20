import {ICommand} from './command.interface.js';
import {TSVFileReader} from '../shared/libs/file-reader/tsv-file-reader.js';
import {createOffer, getMongoURI} from '../shared/helpers/index.js';
import {DefaultUserService, IUserService, UserModel} from '../shared/modules/user/index.js';
import {DefaultOfferService, IOfferService, OfferModel} from '../shared/modules/offer/index.js';
import {IDatabaseClient, MongoDatabaseClient} from '../shared/libs/database-client/index.js';
import {ILogger} from '../shared/logger/index.js';
import {ConsoleLogger} from '../shared/logger/console.logger.js';
import {DEFAULT_USER_PASSWORD} from './command.constant.js';
import {RentalOffer} from '../shared/types/index.js';
import {CommentModel} from '../shared/modules/comment/index.js';
import {RestConfig} from '../shared/libs/config/index.js';

export class ImportCommand implements ICommand {
  private userService: IUserService;
  private offerService: IOfferService;
  private databaseClient: IDatabaseClient;
  private logger: ILogger;
  private salt: string;

  constructor() {
    this.logger = new ConsoleLogger();
    this.offerService = new DefaultOfferService(this.logger, OfferModel, CommentModel);
    this.userService = new DefaultUserService(this.logger, UserModel);
    this.databaseClient = new MongoDatabaseClient(this.logger);
  }

  public getName(): string {
    return '--import';
  }

  private async onImportedLine(line: string): Promise<void> {
    const offer = createOffer(line);
    await this.saveOffer(offer);
  }

  private async saveOffer(offer: RentalOffer) {
    const user = await this.userService.findOrCreate({
      ...offer.author,
      password: DEFAULT_USER_PASSWORD
    }, this.salt);

    await this.offerService.create({
      name: offer.name,
      description: offer.description,
      date: offer.date,
      city: offer.city,
      preimage: offer.preimage,
      images: offer.images,
      isPremium: offer.isPremium,
      rating: offer.rating,
      houseType: offer.houseType,
      roomsCount: offer.roomsCount,
      guestsCount: offer.guestsCount,
      price: offer.price,
      conveniences: offer.conveniences,
      location: offer.location,
    }, user._id.toString());
  }

  public async execute(filename: string): Promise<void> {
    const filepath = filename?.trim();

    if (!filepath) {
      throw new Error('Usage: --import <filepath>');
    }

    const config = new RestConfig(this.logger);
    this.salt = config.get('SALT');
    const uri = getMongoURI(
      config.get('DB_USER'),
      config.get('DB_PASSWORD'),
      config.get('DB_HOST'),
      config.get('DB_PORT'),
      config.get('DB_NAME'),
    );

    await this.databaseClient.connect(uri);
    try {
      const count = await new TSVFileReader(filepath).read((line) => this.onImportedLine(line));
      console.info(`${count} rows imported.`);
    } finally {
      await this.databaseClient.disconnect();
    }
  }
}
