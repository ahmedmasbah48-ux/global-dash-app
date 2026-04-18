import { Modal } from 'react-bootstrap'
import { OrderModalProps } from '../../helpers/Props'
import OrderAdresseItem from '../../components/OrderAdresseItem/OrderAdresseItem'

const OrderAdressesModal: React.FC<OrderModalProps> = ({ order, show, onHide }) => {
  // const facturation = order?.facturationAdresse
  const livraison = order?.adress

  const GetAddress = ({ label, address }: any) => (
    <>
      <h3 className='text-info mb-5'>{`Adresse de ${label}`} :</h3>
      <OrderAdresseItem label='Nom et Prenom' value={`${address?.lastName} ${address?.firstName}`} />
      <OrderAdresseItem label='Telephone' value={`${address?.telephone}`} />
      <OrderAdresseItem label='Adresse Email' value={`${address?.email}`} />
      <OrderAdresseItem label='N° et Nom de rue ' value={`${address?.rueInfo}`} />
      <OrderAdresseItem label='Ville' value={`${address?.ville}`} />
      {address?.region && <OrderAdresseItem label='Region' value={`${address?.region}`} />}
      {address?.codepostal && <OrderAdresseItem label='Code Postal' value={`${address?.codepostal}`} />}
      <OrderAdresseItem label='Pays' value={`${address?.pays}`} />
    </>
  )

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className='fs-3'>Adresses De Commande</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* <GetAddress label='facturation' address={facturation} />
        <hr className='hr-tag' /> */}
        <GetAddress label='livraison' address={livraison} />
      </Modal.Body>
    </Modal>
  )
}

export default OrderAdressesModal