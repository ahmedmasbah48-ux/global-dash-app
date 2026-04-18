import { Modal } from 'react-bootstrap';
import { uploadUrl, variantIconUrl } from '../../helpers/Helpers';
import { OrderModalProps } from '../../helpers/Props';

const OrderDetailsModal: React.FC<OrderModalProps> = ({ order, show, onHide }) => {
  return (
    <Modal show={show} onHide={onHide} centered dialogClassName='order-adresse-modal'>
      <Modal.Header closeButton>
        <Modal.Title className='fs-3'>Liste Des Articles</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className='table-responsive'>
          <table className='table align-middle gs-0 gy-4'>
            <thead>
              <tr className='fw-bold text-muted bg-light'>
                <th className='ps-4 min-w-125px rounded-start'>Image</th>
                <th className='ps-4 min-w-300px rounded-start'>Nom Produit / Pack</th>
                <th className='min-w-100px'>Quantité</th>
                <th className='ps-4 min-w-100px'>Prix Unitaire</th>
                <th className='ps-4 min-w-100px'>Variant</th>
                {/* <th className='ps-4 min-w-100px'>Label</th> */}
              </tr>
            </thead>
            <tbody>
              {order?.orderItems.map((o: any, index: number) => (
                <tr key={index}>
                  <td>
                    <div className='d-flex align-items-center'>
                      <div className='symbol symbol-50px'>
                        <img
                          src={`${uploadUrl}/${o.product
                            ? `product_images/${o.product?.image}`
                            : `pack_images/${o.pack?.image}`}`}
                          className='h-70px w-100px h-lg-70px of-scale'
                          alt=''
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className='text-dark fw-bold d-block mb-1 fs-6'>
                      {`${o.product ? o.product?.title : o.pack?.title}`}
                    </span>
                    {/* {o.isvariant && o.product.variant && (
                      <div className="d-flex align-items-center">
                        <div className={`subvariant-image-content mx-1 d-flex-center c-pointer selected-border`}>
                          <div className="subvariant-image d-flex-center">
                            <img
                              src={`${variantIconUrl}/${o.variant.icon}`}
                              alt={o.variant.label}
                              className='variant-img'
                            />
                          </div>
                        </div>
                        <div className="subvariant-title pt-1 text-info fw-bold">
                          {`${o.variant.reference} ${o.variant.label}`}
                        </div>
                      </div>
                    )} */}
                  </td>
                  <td>
                    <span className='text-dark fw-bold d-block mb-1 fs-6'>
                      <span className="text-info">{o.quantity}</span> {`${o.product ? 'Produit' : 'Pack'}`}
                    </span>
                  </td>
                  <td>
                      <span className='text-dark fw-bold d-block mb-1 fs-6'>
                        <span className="text-info">{o.price}</span> €
                      </span>
                  </td>
                  <td>
                      <span className='text-dark fw-bold d-block mb-1 fs-6'>
                        <span className="text-primary">{o.isvariant ? `${o.isvariant}g` : 'coffret'}</span> 
                      </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <hr className='hr-tag' />

        <h3 className='text-info mb-5'>Autre Informations :</h3>

        <div className="content">
          <p>
            <span className='ms-5 fs-4 min-w-150px d-inline-block'>Methode de payemet :</span>
            <span className='fs-5 fw-bold'>{`${order?.paymentMethod === 'livraison' ? 'À la livraison' : 'Par Carte bancaire'}`}</span>
          </p>
          {order?.orderNote && (
            <>
              <p>
                <span className='ms-5 fs-4 min-w-150px d-inline-block'>Remarque :</span>
              </p>
              <p className='fs-5 fw-bold ms-5'>
                {`${order?.orderNote}`}
              </p>
            </>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default OrderDetailsModal;
