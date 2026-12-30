import {
  FiCreditCard,
  FiGift,
  FiHeadphones,
  FiMapPin,
  FiRotateCcw,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { LuLeaf } from "react-icons/lu";
import Container from "@/component/common/Container";

const ICONS = {
  truck: FiTruck,
  shield: FiShield,
  headset: FiHeadphones,
  return: FiRotateCcw,
  card: FiCreditCard,
  gift: FiGift,
  store: FiMapPin,
  leaf: LuLeaf,
};

const Benefits = ({ settings }) => {
  const items = (settings.items || []).filter((item) => item.title);
  if (!items.length) return null;

  return (
    <section className="mt-12 lg:mt-24" aria-label="Good to know">
      <Container className="flex flex-wrap justify-center gap-x-7.5 gap-y-10">
        {items.map(({ icon, title, text }) => {
          const Icon = ICONS[icon] || FiShield;
          return (
            <div
              key={title}
              className="w-full max-w-[320px] flex-1 basis-[240px] text-center"
            >
              <Icon
                size={44}
                strokeWidth={1.1}
                className="mx-auto text-head"
                aria-hidden="true"
              />
              <h3 className="pb-1 pt-5 uppercase texts_18_medium text-head">
                {title}
              </h3>
              <p className="texts_14_regular text-second">{text}</p>
            </div>
          );
        })}
      </Container>
    </section>
  );
};

export default Benefits;
